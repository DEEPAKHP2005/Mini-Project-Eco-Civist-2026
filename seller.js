"use strict";

(() => {
    if (!window.EcoTrackAuth || !window.EcoTrackAuth.requireRole("Seller")) {
        return;
    }

    const productsStorageKey = "ecotrackProducts";
    const batchesStorageKey = "ecotrackBatches";
    const customerProfileStorageKey = "ecotrackCustomerProfile";
    const transactionsStorageKey = "ecotrackTransactions";
    const deliveriesStorageKey = "ecotrackDeliveries";
    const verifiedBatchIds = new Set();
    const productScanner = {
        reader: document.getElementById("productQrReader"),
        placeholder: document.getElementById("scannerPlaceholder"),
        startButton: document.getElementById("startProductScanner"),
        stopButton: document.getElementById("stopProductScanner"),
        message: document.getElementById("scannerMessage"),
        kind: "product",
        scanner: null,
        running: false,
        starting: false,
        handled: false
    };
    const customerScanner = {
        reader: document.getElementById("customerQrReader"),
        placeholder: document.getElementById("customerScannerPlaceholder"),
        startButton: document.getElementById("startCustomerScanner"),
        stopButton: document.getElementById("stopCustomerScanner"),
        message: document.getElementById("customerScannerMessage"),
        kind: "customer",
        scanner: null,
        running: false,
        starting: false,
        handled: false
    };
    const manualBatchId = document.getElementById("manualBatchId");
    const verifyManualBatchButton = document.getElementById("verifyManualBatch");
    const manualCustomerId = document.getElementById("manualCustomerId");
    const verifyCustomerButton = document.getElementById("verifyCustomerId");
    const validationMessage = document.getElementById("validationMessage");
    const validationResult = document.getElementById("validationResult");
    const expiryStatus = document.getElementById("expiryStatus");
    const resultFields = {
        productName: document.getElementById("resultProductName"),
        productId: document.getElementById("resultProductId"),
        batchId: document.getElementById("resultBatchId"),
        expiryDate: document.getElementById("resultExpiryDate")
    };
    const purchaseForm = document.getElementById("purchaseForm");
    const purchaseCustomer = document.getElementById("purchaseCustomer");
    const selectedBatchId = document.getElementById("selectedBatchId");
    const purchaseQuantity = document.getElementById("purchaseQuantity");
    const confirmPurchaseButton = document.getElementById("confirmPurchaseButton");
    const purchaseMessage = document.getElementById("purchaseMessage");
    const stockTableBody = document.getElementById("stockTableBody");
    const salesHistoryBody = document.getElementById("salesHistoryBody");
    const receivedDeliveriesBody = document.getElementById("receivedDeliveriesBody");
    const receivedDeliveriesMessage = document.getElementById("receivedDeliveriesMessage");
    const dashboardMessage = document.getElementById("dashboardMessage");
    const sellerProfile = JSON.parse(localStorage.getItem("ecotrackSellerProfile"));
    document.getElementById("sellerHeaderName").textContent = sellerProfile.sellerName;
    document.getElementById("sellerProfileName").textContent = sellerProfile.sellerName;
    document.getElementById("sellerShopName").textContent = sellerProfile.shopName;
    document.getElementById("sellerProfileId").textContent = sellerProfile.sellerId;
    document.getElementById("sellerLocation").textContent = sellerProfile.location;
    let selectedCustomer = null;
    let purchaseInProgress = false;
    purchaseQuantity.value = "1";

    function parseDate(value) {
        if (typeof value !== "string") {
            return null;
        }

        const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
        if (!match) {
            return null;
        }

        const year = Number(match[1]);
        const month = Number(match[2]);
        const day = Number(match[3]);
        const date = new Date(0);
        date.setUTCHours(0, 0, 0, 0);
        date.setUTCFullYear(year, month - 1, day);

        if (
            date.getUTCFullYear() !== year ||
            date.getUTCMonth() !== month - 1 ||
            date.getUTCDate() !== day
        ) {
            return null;
        }

        return date.getTime() / 86400000;
    }

    function getTodayDay() {
        const now = new Date();
        const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
        return parseDate(today);
    }

    function getExpiryStatus(expiryDate) {
        const expiryDay = parseDate(expiryDate);
        if (expiryDay === null) {
            throw new Error("The batch expiry date is invalid.");
        }

        const daysRemaining = expiryDay - getTodayDay();
        if (daysRemaining < 0) {
            return {
                label: "EXPIRED - DO NOT SELL",
                saleLabel: "SELL BLOCKED",
                className: "expired",
                saleAllowed: false
            };
        }
        if (daysRemaining <= 7) {
            return { label: "NEAR EXPIRY", saleLabel: "SELL ALLOWED", className: "near", saleAllowed: true };
        }
        return {
            label: "VALID - SALE ALLOWED",
            saleLabel: "SELL ALLOWED",
            className: "valid",
            saleAllowed: true
        };
    }

    function getErrorMessage(error) {
        return error && typeof error.message === "string" && error.message
            ? error.message
            : String(error);
    }

    function readProducts() {
        const savedProducts = localStorage.getItem(productsStorageKey);
        if (savedProducts === null) {
            return [];
        }

        const products = JSON.parse(savedProducts);
        if (!Array.isArray(products) || products.some(product =>
            !product ||
            typeof product.productId !== "string" ||
            !product.productId.trim() ||
            typeof product.productName !== "string" ||
            !product.productName.trim() ||
            (product.pricePerUnit !== undefined &&
                (!Number.isFinite(product.pricePerUnit) || product.pricePerUnit < 0))
        )) {
            throw new Error("Saved product records are invalid.");
        }

        return products;
    }

    function readBatches() {
        const savedBatches = localStorage.getItem(batchesStorageKey);
        if (savedBatches === null) {
            return [];
        }

        const batches = JSON.parse(savedBatches);
        if (!Array.isArray(batches) || batches.some(batch =>
            !batch ||
            typeof batch.batchId !== "string" ||
            !batch.batchId.trim() ||
            typeof batch.productId !== "string" ||
            !batch.productId.trim() ||
            typeof batch.manufacturingDate !== "string" ||
            typeof batch.expiryDate !== "string" ||
            !Number.isSafeInteger(batch.quantity) ||
            batch.quantity < 0 ||
            parseDate(batch.manufacturingDate) === null ||
            parseDate(batch.expiryDate) === null ||
            parseDate(batch.expiryDate) <= parseDate(batch.manufacturingDate)
        )) {
            throw new Error("Saved batch records are invalid.");
        }

        return batches;
    }

    function readCustomerProfile() {
        const savedProfile = localStorage.getItem(customerProfileStorageKey);
        if (savedProfile === null) {
            throw new Error("No Customer profile is registered in this browser. Open the Customer Dashboard first.");
        }

        const profile = JSON.parse(savedProfile);
        if (
            !profile ||
            typeof profile.customerId !== "string" ||
            !profile.customerId.trim() ||
            typeof profile.name !== "string" ||
            !profile.name.trim()
        ) {
            throw new Error("Saved Customer profile is invalid.");
        }

        return profile;
    }

    function readTransactions() {
        const savedTransactions = localStorage.getItem(transactionsStorageKey);
        if (savedTransactions === null) {
            return [];
        }

        const transactions = JSON.parse(savedTransactions);
        if (!Array.isArray(transactions) || transactions.some(transaction =>
            !transaction ||
            typeof transaction.transactionId !== "string" ||
            typeof transaction.customerId !== "string" ||
            typeof transaction.productId !== "string" ||
            typeof transaction.productName !== "string" ||
            typeof transaction.batchId !== "string" ||
            !Number.isSafeInteger(transaction.quantity) ||
            transaction.quantity <= 0 ||
            !Number.isFinite(transaction.unitPrice) ||
            transaction.unitPrice < 0 ||
            !Number.isFinite(transaction.totalAmount) ||
            transaction.totalAmount < 0 ||
            typeof transaction.purchaseDate !== "string" ||
            Number.isNaN(new Date(transaction.purchaseDate).getTime()) ||
            parseDate(transaction.expiryDate) === null
        )) {
            throw new Error("Saved sales history is invalid.");
        }

        return transactions;
    }

    function readDeliveries() {
        const savedDeliveries = localStorage.getItem(deliveriesStorageKey);
        if (savedDeliveries === null) {
            return [];
        }

        const deliveries = JSON.parse(savedDeliveries);
        if (!Array.isArray(deliveries) || deliveries.some(delivery =>
            !delivery ||
            typeof delivery.producerId !== "string" ||
            !delivery.producerId.trim() ||
            typeof delivery.sellerId !== "string" ||
            !delivery.sellerId.trim() ||
            typeof delivery.productId !== "string" ||
            !delivery.productId.trim() ||
            typeof delivery.batchId !== "string" ||
            !delivery.batchId.trim() ||
            !Number.isSafeInteger(delivery.quantity) ||
            delivery.quantity <= 0 ||
            typeof delivery.deliveryDate !== "string" ||
            parseDate(delivery.deliveryDate) === null
        )) {
            throw new Error("Saved delivery records are invalid.");
        }

        return deliveries;
    }

    function formatCurrency(amount) {
        return `₹ ${amount.toFixed(2)}`;
    }

    function formatPurchaseDate(value) {
        const date = new Date(value);
        return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString();
    }

    function showMessage(element, message, type) {
        element.textContent = message;
        element.classList.remove("error", "success");
        if (type) {
            element.classList.add(type);
        }
    }

    function clearValidationResult(message, isError) {
        Object.values(resultFields).forEach(field => {
            field.textContent = "—";
        });
        expiryStatus.className = "status expired";
        expiryStatus.textContent = "SELL BLOCKED";
        validationResult.hidden = false;
        showMessage(validationMessage, message, isError ? "error" : "");
    }

    function getBatchId(identifier) {
        const value = identifier.trim();
        const prefix = "ECOTRACK:BATCH:";
        return value.toUpperCase().startsWith(prefix)
            ? value.slice(prefix.length).trim()
            : value;
    }

    function getCustomerId(identifier) {
        const value = identifier.trim();
        const prefix = "ECOTRACK:CUSTOMER:";
        return value.toUpperCase().startsWith(prefix)
            ? value.slice(prefix.length).trim()
            : value;
    }

    function setCustomerVerificationEnabled(enabled) {
        customerScanner.startButton.disabled = !enabled;
        verifyCustomerButton.disabled = !enabled;
        manualCustomerId.disabled = !enabled;
        customerScanner.placeholder.textContent = enabled
            ? "📷 Start the scanner to activate the camera."
            : "📷 Verify a sellable product batch first.";

        if (!enabled) {
            if (customerScanner.running) {
                stopQrScanner(customerScanner);
            }
            selectedCustomer = null;
            purchaseCustomer.value = "";
            manualCustomerId.value = "";
            showScannerMessage(
                customerScanner,
                "Verify a sellable product batch before verifying a Customer.",
                false
            );
        }
    }

    function isCurrentBatchSellable() {
        const batchId = selectedBatchId.value;
        if (!batchId || !verifiedBatchIds.has(batchId)) {
            return false;
        }

        const batch = readBatches().find(item => item.batchId === batchId);
        return Boolean(
            batch &&
            batch.quantity > 0 &&
            getExpiryStatus(batch.expiryDate).saleAllowed
        );
    }

    function renderBatchOptions(preferredBatchId) {
        const batches = readBatches();
        const currentSelection = preferredBatchId || selectedBatchId.value;
        const batch = batches.find(item => item.batchId === currentSelection);
        if (!batch || !verifiedBatchIds.has(batch.batchId)) {
            if (currentSelection) {
                verifiedBatchIds.delete(currentSelection);
            }
            selectedBatchId.value = "";
            setCustomerVerificationEnabled(false);
            if (
                currentSelection &&
                !validationResult.hidden &&
                resultFields.batchId.textContent === currentSelection
            ) {
                expiryStatus.className = "status expired";
                expiryStatus.textContent = "SELL BLOCKED";
                showMessage(validationMessage, "This batch is no longer available for sale.", "error");
            }
            return;
        }

        const status = getExpiryStatus(batch.expiryDate);
        if (!status.saleAllowed || batch.quantity <= 0) {
            verifiedBatchIds.delete(batch.batchId);
            selectedBatchId.value = "";
            setCustomerVerificationEnabled(false);
            if (!validationResult.hidden && resultFields.batchId.textContent === batch.batchId) {
                expiryStatus.className = "status expired";
                expiryStatus.textContent = "SELL BLOCKED";
                showMessage(
                    validationMessage,
                    status.saleAllowed ? "This batch has no available stock." : "This batch has expired and cannot be sold.",
                    "error"
                );
            }
            return;
        }

        selectedBatchId.value = batch.batchId;
        setCustomerVerificationEnabled(true);
    }

    function verifyBatch(identifier) {
        const batchId = getBatchId(identifier);
        if (!batchId) {
            verifiedBatchIds.clear();
            selectedBatchId.value = "";
            setCustomerVerificationEnabled(false);
            clearValidationResult("Enter a Batch ID or scan a Producer QR code.", true);
            updatePurchaseForm();
            return;
        }

        try {
            const products = readProducts();
            const batches = readBatches();
            const batch = batches.find(savedBatch =>
                savedBatch.batchId.toLowerCase() === batchId.toLowerCase()
            );
            if (!batch) {
                verifiedBatchIds.clear();
                selectedBatchId.value = "";
                setCustomerVerificationEnabled(false);
                clearValidationResult(`No batch with ID "${batchId}" was found.`, true);
                updatePurchaseForm();
                return;
            }

            const product = products.find(item => item.productId === batch.productId);
            if (!product) {
                verifiedBatchIds.clear();
                selectedBatchId.value = "";
                setCustomerVerificationEnabled(false);
                clearValidationResult(
                    `Batch "${batch.batchId}" refers to a product that is not registered.`,
                    true
                );
                updatePurchaseForm();
                return;
            }

            const status = getExpiryStatus(batch.expiryDate);
            resultFields.productName.textContent = product.productName;
            resultFields.productId.textContent = product.productId;
            resultFields.batchId.textContent = batch.batchId;
            resultFields.expiryDate.textContent = batch.expiryDate;
            const canSell = status.saleAllowed && batch.quantity > 0;
            expiryStatus.className = `status ${canSell ? "valid" : "expired"}`;
            expiryStatus.textContent = canSell ? status.saleLabel : "SELL BLOCKED";
            validationResult.hidden = false;

            if (canSell) {
                verifiedBatchIds.clear();
                verifiedBatchIds.add(batch.batchId);
                showMessage(validationMessage, "Product verified. Verify the Customer to continue.", "");
                renderBatchOptions(batch.batchId);
            } else {
                verifiedBatchIds.clear();
                selectedBatchId.value = "";
                setCustomerVerificationEnabled(false);
                renderBatchOptions();
                showMessage(
                    validationMessage,
                    status.saleAllowed ? "This batch has no available stock." : "Expired batches cannot be sold.",
                    "error"
                );
            }
            updatePurchaseForm();
        } catch (error) {
            verifiedBatchIds.clear();
            selectedBatchId.value = "";
            setCustomerVerificationEnabled(false);
            clearValidationResult(
                `Could not read Producer data: ${getErrorMessage(error)}`,
                true
            );
            showMessage(dashboardMessage, `Could not load products or batches: ${getErrorMessage(error)}`, "error");
            confirmPurchaseButton.disabled = true;
        }
    }

    function renderCustomer(profile) {
        selectedCustomer = profile;
        purchaseCustomer.value = `${profile.name} (${profile.customerId})`;
        showMessage(customerScanner.message, `Verified customer: ${profile.name} (${profile.customerId}).`, "");
        updatePurchaseForm();
    }

    function verifyCustomer(identifier) {
        let batchIsSellable;
        try {
            batchIsSellable = isCurrentBatchSellable();
        } catch (error) {
            selectedCustomer = null;
            purchaseCustomer.value = "";
            showScannerMessage(
                customerScanner,
                `Could not recheck the selected product batch: ${getErrorMessage(error)}`,
                true
            );
            updatePurchaseForm();
            return;
        }

        if (!batchIsSellable) {
            const batchId = selectedBatchId.value;
            if (batchId) {
                verifyBatch(batchId);
            } else {
                setCustomerVerificationEnabled(false);
            }
            showScannerMessage(customerScanner, "Verify a sellable product batch before verifying a Customer.", true);
            updatePurchaseForm();
            return;
        }

        const customerIdentifier = getCustomerId(identifier);
        if (!customerIdentifier) {
            selectedCustomer = null;
            purchaseCustomer.value = "";
            showMessage(customerScanner.message, "Enter a Customer ID or scan the Customer QR code.", "error");
            updatePurchaseForm();
            return;
        }

        try {
            const profile = readCustomerProfile();
            const matchesCustomerId = profile.customerId.toLowerCase() === customerIdentifier.toLowerCase();
            const matchesQrIdentifier = typeof profile.qrIdentifier === "string" &&
                profile.qrIdentifier.trim().toLowerCase() === customerIdentifier.toLowerCase();
            if (!matchesCustomerId && !matchesQrIdentifier) {
                selectedCustomer = null;
                purchaseCustomer.value = "";
                showMessage(customerScanner.message, "That ID or QR identifier does not match a registered Customer profile.", "error");
                updatePurchaseForm();
                return;
            }

            renderCustomer(profile);
        } catch (error) {
            selectedCustomer = null;
            purchaseCustomer.value = "";
            showMessage(customerScanner.message, getErrorMessage(error), "error");
            updatePurchaseForm();
        }
    }

    function renderStock(products, batches) {
        stockTableBody.replaceChildren();
        if (batches.length === 0) {
            const row = document.createElement("tr");
            const cell = document.createElement("td");
            cell.colSpan = 5;
            cell.textContent = "No product batches are registered.";
            row.appendChild(cell);
            stockTableBody.appendChild(row);
            return;
        }

        batches.forEach(batch => {
            const product = products.find(item => item.productId === batch.productId);
            if (!product) {
                throw new Error(`Batch "${batch.batchId}" refers to a product that is not registered.`);
            }
            const row = document.createElement("tr");
            [product.productId, product.productName, batch.batchId, String(batch.quantity)].forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            const status = getExpiryStatus(batch.expiryDate);
            const statusCell = document.createElement("td");
            const statusBadge = document.createElement("span");
            statusBadge.className = `status ${batch.quantity === 0 && status.saleAllowed ? "near" : status.className}`;
            statusBadge.textContent = batch.quantity === 0 && status.saleAllowed ? "Out of Stock" : status.label.replace(" - SALE ALLOWED", "");
            statusCell.appendChild(statusBadge);
            row.appendChild(statusCell);
            stockTableBody.appendChild(row);
        });
    }

    function renderSalesHistory(transactions) {
        salesHistoryBody.replaceChildren();
        const sortedTransactions = [...transactions].sort((first, second) =>
            second.purchaseDate.localeCompare(first.purchaseDate)
        );

        if (sortedTransactions.length === 0) {
            const row = document.createElement("tr");
            const cell = document.createElement("td");
            cell.colSpan = 5;
            cell.textContent = "No sales have been recorded yet.";
            row.appendChild(cell);
            salesHistoryBody.appendChild(row);
            return;
        }

        sortedTransactions.forEach(transaction => {
            const row = document.createElement("tr");
            [
                transaction.transactionId,
                transaction.customerId,
                transaction.productName,
                String(transaction.quantity),
                formatCurrency(transaction.totalAmount)
            ].forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });
            salesHistoryBody.appendChild(row);
        });
    }

    function refreshReceivedDeliveries() {
        try {
            const products = readProducts();
            const sellerId = sellerProfile.sellerId.toLowerCase();
            const deliveries = readDeliveries()
                .filter(delivery => delivery.sellerId.toLowerCase() === sellerId)
                .sort((first, second) => second.deliveryDate.localeCompare(first.deliveryDate));
            receivedDeliveriesBody.replaceChildren();

            if (deliveries.length === 0) {
                const row = document.createElement("tr");
                const cell = document.createElement("td");
                cell.colSpan = 5;
                cell.textContent = "No products have been delivered to this Seller yet.";
                row.appendChild(cell);
                receivedDeliveriesBody.appendChild(row);
            } else {
                deliveries.forEach(delivery => {
                    const product = products.find(item => item.productId === delivery.productId);
                    const row = document.createElement("tr");
                    [
                        delivery.deliveryDate,
                        delivery.producerId,
                        product ? `${product.productName} (${product.productId})` : delivery.productId,
                        delivery.batchId,
                        String(delivery.quantity)
                    ].forEach(value => {
                        const cell = document.createElement("td");
                        cell.textContent = value;
                        row.appendChild(cell);
                    });
                    receivedDeliveriesBody.appendChild(row);
                });
            }

            showMessage(receivedDeliveriesMessage, "", "");
        } catch (error) {
            showMessage(
                receivedDeliveriesMessage,
                `Could not load received products: ${getErrorMessage(error)}`,
                "error"
            );
        }
    }

    function updateDashboardStats(products, batches, transactions) {
        const totalStock = batches.reduce((total, batch) =>
            getExpiryStatus(batch.expiryDate).saleAllowed ? total + batch.quantity : total,
        0);
        const today = getTodayDay();
        const todaySales = transactions.reduce((total, transaction) => {
            const purchaseDate = new Date(transaction.purchaseDate);
            const purchaseDay = parseDate(
                `${purchaseDate.getFullYear()}-${String(purchaseDate.getMonth() + 1).padStart(2, "0")}-${String(purchaseDate.getDate()).padStart(2, "0")}`
            );
            return purchaseDay === today ? total + transaction.quantity : total;
        }, 0);
        const nearExpiryBatches = batches.filter(batch => {
            const status = getExpiryStatus(batch.expiryDate);
            return status.className === "near";
        }).length;
        const expiredBatches = batches.filter(batch =>
            getExpiryStatus(batch.expiryDate).className === "expired"
        ).length;

        document.getElementById("sellerTotalProducts").textContent = String(totalStock);
        document.getElementById("sellerTodaySales").textContent = String(todaySales);
        document.getElementById("sellerNearExpiry").textContent = String(nearExpiryBatches);
        document.getElementById("sellerExpiredBatches").textContent = String(expiredBatches);
        document.getElementById("expiryNearCount").textContent = String(nearExpiryBatches);
        document.getElementById("expiryExpiredCount").textContent = String(expiredBatches);
    }

    function refreshSellerDashboard() {
        try {
            const products = readProducts();
            const batches = readBatches();
            const transactions = readTransactions();
            renderStock(products, batches);
            renderSalesHistory(transactions);
            updateDashboardStats(products, batches, transactions);
            renderBatchOptions();
            showMessage(dashboardMessage, "", "");
            updatePurchaseForm();
        } catch (error) {
            showMessage(
                dashboardMessage,
                `Could not load Seller records from localStorage: ${getErrorMessage(error)}`,
                "error"
            );
            confirmPurchaseButton.disabled = true;
        }
    }

    function setPurchaseMessage(message, type) {
        showMessage(purchaseMessage, message, type);
    }

    function updatePurchaseForm(updateMessage) {
        purchaseCustomer.value = selectedCustomer
            ? `${selectedCustomer.name} (${selectedCustomer.customerId})`
            : "";

        let isValid = false;
        let reason = "";
        const selectedId = selectedBatchId.value;
        const quantityValue = purchaseQuantity.value;
        const quantity = Number(quantityValue);

        if (!selectedId || !verifiedBatchIds.has(selectedId)) {
            setCustomerVerificationEnabled(false);
            reason = "Scan or enter a valid product batch first.";
        } else {
            try {
                const products = readProducts();
                const batches = readBatches();
                const batch = batches.find(item => item.batchId === selectedId);
                const product = batch && products.find(item => item.productId === batch.productId);

                if (!batch || !product) {
                    verifiedBatchIds.delete(selectedId);
                    selectedBatchId.value = "";
                    setCustomerVerificationEnabled(false);
                    clearValidationResult("The selected batch or product is no longer available.", true);
                    reason = "The selected batch or product is no longer available.";
                } else if (!getExpiryStatus(batch.expiryDate).saleAllowed) {
                    verifiedBatchIds.delete(batch.batchId);
                    selectedBatchId.value = "";
                    setCustomerVerificationEnabled(false);
                    expiryStatus.className = "status expired";
                    expiryStatus.textContent = "SELL BLOCKED";
                    showMessage(validationMessage, "This batch has expired. Sale is blocked.", "error");
                    reason = "This batch has expired. Sale is blocked.";
                } else if (batch.quantity <= 0) {
                    verifiedBatchIds.delete(batch.batchId);
                    selectedBatchId.value = "";
                    setCustomerVerificationEnabled(false);
                    expiryStatus.className = "status expired";
                    expiryStatus.textContent = "SELL BLOCKED";
                    showMessage(validationMessage, "This batch has no available packets.", "error");
                    reason = "This batch has no available packets.";
                } else {
                    const status = getExpiryStatus(batch.expiryDate);
                    expiryStatus.className = "status valid";
                    expiryStatus.textContent = status.saleLabel;
                    setCustomerVerificationEnabled(true);

                    if (!selectedCustomer) {
                        reason = "Verify a Customer ID to continue.";
                    } else if (quantityValue === "" || !Number.isSafeInteger(quantity) || quantity <= 0) {
                        reason = "Enter a positive whole-number packet quantity.";
                    } else if (batch.quantity < quantity) {
                        reason = `Only ${batch.quantity} packet(s) are available in this batch.`;
                    } else {
                        isValid = true;
                    }
                }
            } catch (error) {
                verifiedBatchIds.delete(selectedId);
                selectedBatchId.value = "";
                setCustomerVerificationEnabled(false);
                expiryStatus.className = "status expired";
                expiryStatus.textContent = "SELL BLOCKED";
                validationResult.hidden = false;
                showMessage(validationMessage, "Could not recheck this product batch.", "error");
                reason = `Could not validate this purchase: ${getErrorMessage(error)}`;
            }
        }

        confirmPurchaseButton.disabled = purchaseInProgress || !isValid;
        if (updateMessage !== false) {
            if (!isValid && reason) {
                setPurchaseMessage(reason, "error");
            } else if (isValid && !purchaseInProgress) {
                setPurchaseMessage("Ready to confirm purchase.", "");
            }
        }
    }

    function createUniqueId(prefix, existingIds) {
        for (let attempt = 0; attempt < 5; attempt += 1) {
            const bytes = new Uint8Array(8);
            if (window.crypto && typeof window.crypto.getRandomValues === "function") {
                window.crypto.getRandomValues(bytes);
            } else {
                bytes.forEach((value, index) => {
                    bytes[index] = Math.floor(Math.random() * 256);
                });
            }
            const token = Array.from(bytes, value =>
                value.toString(16).padStart(2, "0")
            ).join("").toUpperCase();
            const identifier = `${prefix}-${Date.now().toString(36).toUpperCase()}-${token}`;
            if (!existingIds.has(identifier)) {
                return identifier;
            }
        }
        throw new Error("Could not generate a unique Transaction ID. Please try again.");
    }

    function restoreStorageValue(key, value) {
        if (value === null) {
            localStorage.removeItem(key);
        } else {
            localStorage.setItem(key, value);
        }
    }

    function savePurchase(updatedBatches, updatedTransactions) {
        const originalBatches = localStorage.getItem(batchesStorageKey);
        const originalTransactions = localStorage.getItem(transactionsStorageKey);
        let batchesSaved = false;
        let transactionsSaved = false;

        try {
            localStorage.setItem(batchesStorageKey, JSON.stringify(updatedBatches));
            batchesSaved = true;
            localStorage.setItem(transactionsStorageKey, JSON.stringify(updatedTransactions));
            transactionsSaved = true;
        } catch (error) {
            let rollbackError = null;
            try {
                if (transactionsSaved) {
                    restoreStorageValue(transactionsStorageKey, originalTransactions);
                }
                if (batchesSaved) {
                    restoreStorageValue(batchesStorageKey, originalBatches);
                }
            } catch (failure) {
                rollbackError = failure;
            }

            if (rollbackError) {
                throw new Error(
                    `Purchase storage failed and rollback was unsuccessful: ${getErrorMessage(rollbackError)}`
                );
            }
            throw error;
        }
    }

    function submitPurchase(event) {
        event.preventDefault();
        if (purchaseInProgress || confirmPurchaseButton.disabled) {
            return;
        }
        purchaseInProgress = true;
        confirmPurchaseButton.disabled = true;

        try {
            const products = readProducts();
            const batches = readBatches();
            const transactions = readTransactions();
            const batchId = selectedBatchId.value;
            if (!batchId || !verifiedBatchIds.has(batchId)) {
                throw new Error("Scan and select a valid product batch before purchase.");
            }

            const batch = batches.find(item => item.batchId === batchId);
            const product = batch && products.find(item => item.productId === batch.productId);
            if (!batch || !product) {
                verifyBatch(batchId);
                throw new Error("The selected batch or its product could not be found.");
            }
            if (!getExpiryStatus(batch.expiryDate).saleAllowed) {
                verifyBatch(batchId);
                throw new Error("This batch has expired and cannot be sold.");
            }
            if (batch.quantity <= 0) {
                verifyBatch(batchId);
                throw new Error("This batch has no available packets.");
            }

            const quantity = Number(purchaseQuantity.value);
            if (!Number.isSafeInteger(quantity) || quantity <= 0) {
                throw new Error("Packet quantity must be a positive whole number.");
            }
            if (quantity > batch.quantity) {
                throw new Error(`Only ${batch.quantity} packet(s) are available in this batch.`);
            }

            if (!selectedCustomer) {
                throw new Error("Verify a Customer ID before confirming the purchase.");
            }
            const customer = readCustomerProfile();
            if (customer.customerId.toLowerCase() !== selectedCustomer.customerId.toLowerCase()) {
                selectedCustomer = null;
                purchaseCustomer.value = "";
                throw new Error("The verified Customer profile has changed. Verify the Customer again.");
            }

            const unitPrice = product.pricePerUnit === undefined ? 0 : product.pricePerUnit;
            const totalAmount = Math.round(
                (unitPrice * quantity + Number.EPSILON) * 100
            ) / 100;
            if (!Number.isFinite(totalAmount)) {
                throw new Error("The purchase record could not be calculated.");
            }

            const existingIds = new Set(transactions.map(transaction => transaction.transactionId));
            const transaction = {
                transactionId: createUniqueId("TX", existingIds),
                sellerId: sellerProfile.sellerId,
                customerId: customer.customerId,
                productId: product.productId,
                productName: product.productName,
                batchId: batch.batchId,
                quantity,
                unitPrice,
                totalAmount,
                purchaseDate: new Date().toISOString(),
                expiryDate: batch.expiryDate
            };
            const updatedBatches = batches.map(item =>
                item.batchId === batch.batchId
                    ? { ...item, quantity: item.quantity - quantity }
                    : item
            );
            const updatedTransactions = [...transactions, transaction];

            savePurchase(updatedBatches, updatedTransactions);
            purchaseForm.reset();
            manualBatchId.value = "";
            manualCustomerId.value = "";
            selectedBatchId.value = "";
            verifiedBatchIds.clear();
            selectedCustomer = null;
            validationResult.hidden = true;
            Object.values(resultFields).forEach(field => {
                field.textContent = "";
            });
            expiryStatus.className = "status";
            expiryStatus.textContent = "";
            showMessage(validationMessage, "Scan a Product QR code or enter a Batch ID to begin.", "");
            setCustomerVerificationEnabled(false);
            purchaseQuantity.value = "1";
            refreshSellerDashboard();
            setPurchaseMessage(`Purchase confirmed. Transaction ID: ${transaction.transactionId}`, "success");
        } catch (error) {
            setPurchaseMessage(getErrorMessage(error), "error");
        } finally {
            purchaseInProgress = false;
            updatePurchaseForm(false);
        }
    }

    function showScannerMessage(state, message, isError) {
        showMessage(state.message, message, isError ? "error" : "");
    }

    async function stopQrScanner(state) {
        if (!state.scanner || !state.running) {
            return;
        }

        try {
            await state.scanner.stop();
            state.running = false;
            state.starting = false;
            state.startButton.disabled = false;
            state.stopButton.disabled = true;
            state.placeholder.hidden = false;
            state.scanner.clear();
            showScannerMessage(state, "Scanner stopped and camera released.", false);
        } catch (error) {
            showScannerMessage(state, `Could not stop the camera: ${getErrorMessage(error)}`, true);
            state.stopButton.disabled = false;
        }
    }

    async function startQrScanner(state) {
        if (state.running || state.starting) {
            return;
        }

        if (state.kind === "customer") {
            try {
                if (!isCurrentBatchSellable()) {
                    if (selectedBatchId.value) {
                        verifyBatch(selectedBatchId.value);
                    }
                    showScannerMessage(state, "Verify a sellable product batch before scanning a Customer.", true);
                    return;
                }
            } catch (error) {
                showScannerMessage(state, `Could not recheck the product batch: ${getErrorMessage(error)}`, true);
                return;
            }
        }

        const library = window.__Html5QrcodeLibrary__;
        const Html5Qrcode = window.Html5Qrcode || (library && library.Html5Qrcode);
        if (typeof Html5Qrcode !== "function") {
            showScannerMessage(state, "The QR scanner library could not be loaded. Use manual ID entry instead.", true);
            return;
        }

        state.starting = true;
        state.startButton.disabled = true;
        state.placeholder.hidden = true;
        showScannerMessage(state, "Requesting camera access...", false);

        try {
            state.scanner = new Html5Qrcode(state.reader.id);
            state.handled = false;
            await state.scanner.start(
                { facingMode: "environment" },
                {
                    fps: 10,
                    qrbox: (viewfinderWidth, viewfinderHeight) => {
                        const size = Math.min(250, viewfinderWidth, viewfinderHeight);
                        return { width: size, height: size };
                    }
                },
                decodedText => {
                    if (state.handled) {
                        return;
                    }
                    state.handled = true;
                    if (state.kind === "product") {
                        manualBatchId.value = decodedText;
                        verifyBatch(decodedText);
                    } else {
                        manualCustomerId.value = decodedText;
                        verifyCustomer(decodedText);
                    }
                    window.setTimeout(() => {
                        stopQrScanner(state);
                    }, 0);
                }
            );

            state.running = true;
            state.starting = false;
            state.stopButton.disabled = false;
            showScannerMessage(state, "Camera is active. Point it at the matching QR code.", false);
        } catch (error) {
            state.running = false;
            state.starting = false;
            state.startButton.disabled = false;
            state.stopButton.disabled = true;
            state.placeholder.hidden = false;
            showScannerMessage(
                state,
                `Unable to start the camera: ${getErrorMessage(error)} Use manual ID entry instead.`,
                true
            );
        }
    }

    productScanner.startButton.addEventListener("click", () => startQrScanner(productScanner));
    productScanner.stopButton.addEventListener("click", () => stopQrScanner(productScanner));
    customerScanner.startButton.addEventListener("click", () => startQrScanner(customerScanner));
    customerScanner.stopButton.addEventListener("click", () => stopQrScanner(customerScanner));

    verifyManualBatchButton.addEventListener("click", () => {
        verifyBatch(manualBatchId.value);
    });
    manualBatchId.addEventListener("keydown", event => {
        if (event.key === "Enter") {
            event.preventDefault();
            verifyBatch(manualBatchId.value);
        }
    });
    verifyCustomerButton.addEventListener("click", () => {
        verifyCustomer(manualCustomerId.value);
    });
    manualCustomerId.addEventListener("keydown", event => {
        if (event.key === "Enter") {
            event.preventDefault();
            verifyCustomer(manualCustomerId.value);
        }
    });

    purchaseQuantity.addEventListener("input", updatePurchaseForm);
    purchaseForm.addEventListener("submit", submitPurchase);

    window.addEventListener("storage", event => {
        if (
            event.key === productsStorageKey ||
            event.key === batchesStorageKey ||
            event.key === transactionsStorageKey
        ) {
            refreshSellerDashboard();
        }
        if (event.key === deliveriesStorageKey || event.key === productsStorageKey) {
            refreshReceivedDeliveries();
        }
        if (event.key === customerProfileStorageKey) {
            try {
                const currentProfile = readCustomerProfile();
                if (
                    selectedCustomer &&
                    selectedCustomer.customerId.toLowerCase() !== currentProfile.customerId.toLowerCase()
                ) {
                    selectedCustomer = null;
                }
            } catch (error) {
                selectedCustomer = null;
                showScannerMessage(
                    customerScanner,
                    `Could not read the Customer profile: ${getErrorMessage(error)}`,
                    true
                );
            }
            updatePurchaseForm();
        }
    });

    refreshSellerDashboard();
    updatePurchaseForm();
    refreshReceivedDeliveries();
})();
