"use strict";

(() => {
    const customerProfileStorageKey = "ecotrackCustomerProfile";
    const transactionsStorageKey = "ecotrackTransactions";
    const productsStorageKey = "ecotrackProducts";
    const batchesStorageKey = "ecotrackBatches";
    const dustbinsStorageKey = "ecotrackDustbins";
    const disposalsStorageKey = "ecotrackDisposals";
    const penaltiesStorageKey = "ecotrackCivicPenalties";
    const disposalRadiusMeters = 30;
    const maximumLocationAccuracyMeters = 30;
    const maximumLocationAttempts = 3;
    const locationRetryDelayMilliseconds = 800;
    const customerProfileFormPanel = document.getElementById("customerProfileFormPanel");
    const customerProfileDisplay = document.getElementById("customerProfileDisplay");
    const customerProfileForm = document.getElementById("customerProfileForm");
    const customerProfileFormTitle = document.getElementById("customerProfileFormTitle");
    const customerProfileNameInput = document.getElementById("customerProfileName");
    const customerProfileEmailInput = document.getElementById("customerProfileEmail");
    const saveCustomerProfileButton = document.getElementById("saveCustomerProfile");
    const cancelCustomerProfileEditButton = document.getElementById("cancelCustomerProfileEdit");
    const editCustomerProfileButton = document.getElementById("editCustomerProfile");
    const customerProfileMessage = document.getElementById("customerProfileMessage");
    const customerHeaderName = document.getElementById("customerHeaderName");
    const customerName = document.getElementById("customerName");
    const customerId = document.getElementById("customerId");
    const customerEmail = document.getElementById("customerEmail");
    const customerMemberSince = document.getElementById("customerMemberSince");
    const customerQrCode = document.getElementById("customerQrCode");
    const customerQrMessage = document.getElementById("customerQrMessage");
    const downloadCustomerQrButton = document.getElementById("downloadCustomerQr");
    const customerPurchaseHistoryBody = document.getElementById("customerPurchaseHistoryBody");
    const customerPurchaseMessage = document.getElementById("customerPurchaseMessage");
    const customerPurchaseCustomerId = document.getElementById("customerPurchaseCustomerId");
    const purchaseSearch = document.getElementById("purchaseSearch");
    const purchaseMonthFilter = document.getElementById("purchaseMonthFilter");
    const totalCustomerPurchases = document.getElementById("totalCustomerPurchases");
    const monthlyCustomerPurchases = document.getElementById("monthlyCustomerPurchases");
    const monthlyPurchasePatternItems = document.getElementById("monthlyPurchasePatternItems");
    const monthlyTopProducts = document.getElementById("monthlyTopProducts");
    const purchasedProductSelect = document.getElementById("purchasedProductSelect");
    const foodAwarenessMessage = document.getElementById("foodAwarenessMessage");
    const foodAwarenessDetails = document.getElementById("foodAwarenessDetails");
    const foodAwarenessProductName = document.getElementById("foodAwarenessProductName");
    const foodAwarenessProductId = document.getElementById("foodAwarenessProductId");
    const foodAwarenessBrand = document.getElementById("foodAwarenessBrand");
    const foodAdditiveExplanations = document.getElementById("foodAdditiveExplanations");
    const consumptionForm = document.getElementById("consumptionForm");
    const consumptionServings = document.getElementById("consumptionServings");
    const confirmConsumption = document.getElementById("confirmConsumption");
    const consumptionMessage = document.getElementById("consumptionMessage");
    const foodIntakeEstimate = document.getElementById("foodIntakeEstimate");
    const wasteBatchIdInput = document.getElementById("wasteBatchId");
    const verifyWasteBatchButton = document.getElementById("verifyWasteBatch");
    const wastePurchaseTransactionSelect = document.getElementById("wastePurchaseTransaction");
    const wasteProductResult = document.getElementById("wasteProductResult");
    const wasteProductMessage = document.getElementById("wasteProductScannerMessage");
    const wasteProductResultFields = {
        productName: document.getElementById("wasteProductName"),
        productId: document.getElementById("wasteProductId"),
        batchId: document.getElementById("wasteVerifiedBatchId"),
        remaining: document.getElementById("wasteRemainingQuantity")
    };
    const wasteDustbinIdInput = document.getElementById("wasteDustbinId");
    const verifyWasteDustbinButton = document.getElementById("verifyWasteDustbin");
    const wasteDustbinResult = document.getElementById("wasteDustbinResult");
    const wasteDustbinMessage = document.getElementById("wasteDustbinScannerMessage");
    const wasteDustbinResultFields = {
        dustbinId: document.getElementById("wasteVerifiedDustbinId"),
        location: document.getElementById("wasteDustbinLocation"),
        wasteType: document.getElementById("wasteType")
    };
    const wasteDustbinProximity = document.getElementById("wasteDustbinProximity");
    const nearbyDustbinsMapElement = document.getElementById("nearbyDustbinsMap");
    const nearbyMapStatus = document.getElementById("nearbyMapStatus");
    const nearbyDustbinsMessage = document.getElementById("nearbyDustbinsMessage");
    const nearbyDustbinsList = document.getElementById("nearbyDustbinsList");
    const nearbyWasteTypeSelect = document.getElementById("nearbyWasteType");
    const findMyLocationButton = document.getElementById("findMyLocation");
    const disposalForm = document.getElementById("disposalForm");
    const disposalQuantityInput = document.getElementById("disposalQuantity");
    const confirmDisposalButton = document.getElementById("confirmDisposal");
    const disposalMessage = document.getElementById("disposalMessage");
    const customerDisposalHistoryBody = document.getElementById("customerDisposalHistoryBody");
    const customerDisposalCount = document.getElementById("customerDisposalCount");
    const customerScoreDisposals = document.getElementById("customerScoreDisposals");
    const civicPurchasedPackets = document.getElementById("civicPurchasedPackets");
    const civicOnTimeDisposalQuantity = document.getElementById("civicOnTimeDisposalQuantity");
    const civicScoreMessage = document.getElementById("civicScoreMessage");
    const civicScoreMeter = document.querySelector(".civic-score-meter");
    const civicScoreProgress = document.getElementById("civicScoreProgress");
    const civicScoreValue = document.getElementById("civicScoreValue");
    const dashboardCivicScore = document.getElementById("dashboardCivicScore");
    const civicScoreLevel = document.getElementById("civicScoreLevel");
    const totalCivicPointsDeducted = document.getElementById("totalCivicPointsDeducted");
    const pendingDisposalCount = document.getElementById("pendingDisposalCount");
    const pendingDisposalUnits = document.getElementById("pendingDisposalUnits");
    const overdueDisposalUnits = document.getElementById("overdueDisposalUnits");
    const pendingDisposalList = document.getElementById("pendingDisposalList");
    const customerCivicHistoryBody = document.getElementById("customerCivicHistoryBody");
    const wasteProductScanner = {
        reader: document.getElementById("wasteProductQrReader"),
        placeholder: document.getElementById("wasteProductScannerPlaceholder"),
        startButton: document.getElementById("startWasteProductScanner"),
        stopButton: document.getElementById("stopWasteProductScanner"),
        message: wasteProductMessage,
        kind: "product",
        scanner: null,
        running: false,
        starting: false,
        handled: false
    };
    const wasteDustbinScanner = {
        reader: document.getElementById("wasteDustbinQrReader"),
        placeholder: document.getElementById("wasteDustbinScannerPlaceholder"),
        startButton: document.getElementById("startWasteDustbinScanner"),
        stopButton: document.getElementById("stopWasteDustbinScanner"),
        message: wasteDustbinMessage,
        kind: "dustbin",
        scanner: null,
        running: false,
        starting: false,
        handled: false
    };
    const foodAwarenessFieldIds = {
        ingredients: "foodIngredients",
        additives: "foodAdditives",
        servingSize: "foodServingSize",
        calories: "foodCalories",
        protein: "foodProtein",
        carbohydrates: "foodCarbohydrates",
        totalFat: "foodTotalFat",
        saturatedFat: "foodSaturatedFat",
        addedSugar: "foodAddedSugar",
        sodium: "foodSodium",
        allergens: "foodAllergens"
    };
    const intakeNutritionFields = [
        ["calories", "Calories", "kcal"],
        ["protein", "Protein", "g"],
        ["carbohydrates", "Carbohydrates", "g"],
        ["totalFat", "Total Fat", "g"],
        ["saturatedFat", "Saturated Fat", "g"],
        ["addedSugar", "Added Sugar", "g"],
        ["sodium", "Sodium", "mg"]
    ];
    const additiveExplanations = {
        "300": "Ascorbic acid (vitamin C), used as an antioxidant to help limit oxidation.",
        "322": "Lecithins, used as emulsifiers to help ingredients such as oil and water mix.",
        "330": "Citric acid, used to regulate acidity.",
        "415": "Xanthan gum, used as a thickener or stabilizer."
    };
    const unavailableManufacturerInfo = "Information not provided by manufacturer";
    let activeCustomer = null;
    let productCatalogError = "";
    let verifiedWasteBatch = null;
    let verifiedWasteDustbin = null;
    let dustbinProximityAllowed = false;
    let dustbinLocationCheckInProgress = false;
    let dustbinLocationCheckSequence = 0;
    let disposalInProgress = false;
    let nearbyMap = null;
    let nearbyDustbinLayer = null;
    let customerLocationMarker = null;
    let customerCoordinates = null;
    let hasFittedNearbyMap = false;
    let nearbyMapUnavailable = false;
    let civicDeadlineTimer = null;

    function createRandomToken(byteLength) {
        const bytes = new Uint8Array(byteLength);
        if (window.crypto && typeof window.crypto.getRandomValues === "function") {
            window.crypto.getRandomValues(bytes);
        } else {
            bytes.forEach((value, index) => {
                bytes[index] = Math.floor(Math.random() * 256);
            });
        }

        return Array.from(bytes, value => value.toString(16).padStart(2, "0")).join("").toUpperCase();
    }

    function createCustomerId() {
        return `CU-${createRandomToken(8)}`;
    }

    function createQrIdentifier(customerId) {
        let qrIdentifier;
        do {
            qrIdentifier = `CQR-${createRandomToken(12)}`;
        } while (qrIdentifier.toLowerCase() === customerId.toLowerCase());
        return qrIdentifier;
    }

    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    function readCustomerProfile() {
        const storedProfile = localStorage.getItem(customerProfileStorageKey);
        if (storedProfile === null) {
            return null;
        }

        let profile = JSON.parse(storedProfile);
        if (
            !profile ||
            typeof profile.customerId !== "string" ||
            !profile.customerId.trim() ||
            typeof profile.name !== "string" ||
            !profile.name.trim() ||
            typeof profile.email !== "string" ||
            !isValidEmail(profile.email.trim()) ||
            typeof profile.memberSince !== "string" ||
            Number.isNaN(new Date(profile.memberSince).getTime())
        ) {
            throw new Error("Saved Customer profile is invalid.");
        }

        if (
            typeof profile.qrIdentifier !== "string" ||
            !profile.qrIdentifier.trim() ||
            profile.qrIdentifier.toLowerCase() === profile.customerId.toLowerCase()
        ) {
            profile = { ...profile, qrIdentifier: createQrIdentifier(profile.customerId) };
            localStorage.setItem(customerProfileStorageKey, JSON.stringify(profile));
        }

        return profile;
    }

    function readTransactions() {
        const storedTransactions = localStorage.getItem(transactionsStorageKey);
        if (storedTransactions === null) {
            return [];
        }

        const transactions = JSON.parse(storedTransactions);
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
            (transaction.expiryDate !== undefined && typeof transaction.expiryDate !== "string")
        )) {
            throw new Error("Saved purchase history is invalid.");
        }

        return transactions;
    }

    function readBatches() {
        const storedBatches = localStorage.getItem(batchesStorageKey);
        if (storedBatches === null) {
            return [];
        }

        const batches = JSON.parse(storedBatches);
        if (!Array.isArray(batches) || batches.some(batch =>
            !batch ||
            typeof batch.batchId !== "string" ||
            !batch.batchId.trim() ||
            typeof batch.productId !== "string" ||
            !batch.productId.trim() ||
            typeof batch.manufacturingDate !== "string" ||
            typeof batch.expiryDate !== "string"
        )) {
            throw new Error("Saved batch records are invalid.");
        }

        return batches;
    }

    function readDustbins() {
        const storedDustbins = localStorage.getItem(dustbinsStorageKey);
        if (storedDustbins === null) {
            return [];
        }

        const dustbins = JSON.parse(storedDustbins);
        if (!Array.isArray(dustbins) || dustbins.some(dustbin =>
            !dustbin ||
            typeof dustbin.dustbinId !== "string" ||
            !/^DB\d{3,}$/.test(dustbin.dustbinId) ||
            typeof dustbin.location !== "string" ||
            !dustbin.location.trim() ||
            typeof dustbin.wasteType !== "string" ||
            !dustbin.wasteType.trim() ||
            typeof dustbin.active !== "boolean" ||
            (dustbin.locationName !== undefined &&
                (typeof dustbin.locationName !== "string" || !dustbin.locationName.trim())) ||
            !hasValidDustbinCoordinates(dustbin)
        )) {
            throw new Error("Saved dustbin records are invalid.");
        }

        return dustbins;
    }

    function hasValidDustbinCoordinates(dustbin) {
        const hasLatitude = dustbin.latitude !== undefined && dustbin.latitude !== null;
        const hasLongitude = dustbin.longitude !== undefined && dustbin.longitude !== null;
        if (!hasLatitude && !hasLongitude) {
            return true;
        }
        return hasLatitude && hasLongitude &&
            Number.isFinite(dustbin.latitude) &&
            dustbin.latitude >= -90 && dustbin.latitude <= 90 &&
            Number.isFinite(dustbin.longitude) &&
            dustbin.longitude >= -180 && dustbin.longitude <= 180;
    }

    function getDustbinLocationName(dustbin) {
        return typeof dustbin.locationName === "string" && dustbin.locationName.trim()
            ? dustbin.locationName.trim()
            : dustbin.location;
    }

    function readDisposals() {
        const storedDisposals = localStorage.getItem(disposalsStorageKey);
        if (storedDisposals === null) {
            return [];
        }

        const disposals = JSON.parse(storedDisposals);
        const disposalIds = new Set();
        if (!Array.isArray(disposals) || disposals.some(disposal => {
            if (
                !disposal ||
                typeof disposal.disposalId !== "string" ||
                !disposal.disposalId.trim() ||
                disposalIds.has(disposal.disposalId) ||
                typeof disposal.customerId !== "string" ||
                typeof disposal.productId !== "string" ||
                typeof disposal.productName !== "string" ||
                typeof disposal.batchId !== "string" ||
                !Number.isSafeInteger(disposal.quantity) ||
                disposal.quantity <= 0 ||
                typeof disposal.dustbinId !== "string" ||
                typeof disposal.dustbinLocation !== "string" ||
                typeof disposal.wasteType !== "string" ||
                typeof disposal.disposalDate !== "string" ||
                Number.isNaN(new Date(disposal.disposalDate).getTime()) ||
                disposal.reportType !== "Self-reported" ||
                (disposal.purchaseTransactionId !== undefined &&
                    (typeof disposal.purchaseTransactionId !== "string" ||
                        !disposal.purchaseTransactionId.trim()))
            ) {
                return true;
            }
            disposalIds.add(disposal.disposalId);
            return false;
        })) {
            throw new Error("Saved disposal records are invalid.");
        }

        return disposals;
    }

    function isValidCalendarDate(value) {
        if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
            return false;
        }
        const [year, month, day] = value.split("-").map(Number);
        const date = new Date(0);
        date.setUTCHours(0, 0, 0, 0);
        date.setUTCFullYear(year, month - 1, day);
        return date.getUTCFullYear() === year &&
            date.getUTCMonth() === month - 1 &&
            date.getUTCDate() === day;
    }

    function getCalendarDayNumber(value) {
        if (!isValidCalendarDate(value)) {
            return null;
        }
        const [year, month, day] = value.split("-").map(Number);
        const date = new Date(0);
        date.setUTCHours(0, 0, 0, 0);
        date.setUTCFullYear(year, month - 1, day);
        return date.getTime() / 86400000;
    }

    function getLocalDateKey(date) {
        return [
            String(date.getFullYear()).padStart(4, "0"),
            String(date.getMonth() + 1).padStart(2, "0"),
            String(date.getDate()).padStart(2, "0")
        ].join("-");
    }

    function getLocalDateKeyForTimestamp(value) {
        const date = new Date(value);
        return Number.isNaN(date.getTime()) ? null : getLocalDateKey(date);
    }

    function getTodayLocalDateKey() {
        return getLocalDateKey(new Date());
    }

    function readCivicPenalties() {
        const storedPenalties = localStorage.getItem(penaltiesStorageKey);
        if (storedPenalties === null) {
            return [];
        }

        const penalties = JSON.parse(storedPenalties);
        const penaltyIds = new Set();
        const transactionIds = new Set();
        if (!Array.isArray(penalties) || penalties.some(penalty => {
            const expectedPoints = penalty && Number.isSafeInteger(penalty.overdueQuantity)
                ? penalty.overdueQuantity * 5
                : NaN;
            if (
                !penalty ||
                typeof penalty.penaltyId !== "string" ||
                !penalty.penaltyId.trim() ||
                penaltyIds.has(penalty.penaltyId) ||
                penalty.penaltyType !== "missed-disposal-reporting" ||
                typeof penalty.purchaseTransactionId !== "string" ||
                !penalty.purchaseTransactionId.trim() ||
                transactionIds.has(penalty.purchaseTransactionId) ||
                typeof penalty.customerId !== "string" ||
                !penalty.customerId.trim() ||
                typeof penalty.productId !== "string" ||
                !penalty.productId.trim() ||
                typeof penalty.productName !== "string" ||
                typeof penalty.batchId !== "string" ||
                !penalty.batchId.trim() ||
                !isValidCalendarDate(penalty.expiryDate) ||
                !Number.isSafeInteger(penalty.overdueQuantity) ||
                penalty.overdueQuantity <= 0 ||
                !Number.isSafeInteger(expectedPoints) ||
                penalty.pointsDeducted !== expectedPoints ||
                typeof penalty.createdAt !== "string" ||
                Number.isNaN(new Date(penalty.createdAt).getTime()) ||
                !["active", "reversed"].includes(penalty.status) ||
                (penalty.status === "reversed" &&
                    (typeof penalty.reversedAt !== "string" ||
                        Number.isNaN(new Date(penalty.reversedAt).getTime()) ||
                        typeof penalty.reversalNote !== "string" ||
                        !penalty.reversalNote.trim()))
            ) {
                return true;
            }
            penaltyIds.add(penalty.penaltyId);
            transactionIds.add(penalty.purchaseTransactionId);
            return false;
        })) {
            throw new Error("Saved missed disposal reporting penalties are invalid or duplicated.");
        }
        return penalties;
    }

    function readProducts() {
        const storedProducts = localStorage.getItem(productsStorageKey);
        if (storedProducts === null) {
            return [];
        }

        const products = JSON.parse(storedProducts);
        if (!Array.isArray(products) || products.some(product =>
            !product ||
            typeof product.productId !== "string" ||
            !product.productId.trim() ||
            typeof product.productName !== "string" ||
            !product.productName.trim()
        )) {
            throw new Error("Saved product records are invalid.");
        }

        return products;
    }

    function getErrorMessage(error) {
        return error && typeof error.message === "string" && error.message
            ? error.message
            : String(error);
    }

    function setProfileMessage(message, type) {
        customerProfileMessage.textContent = message;
        customerProfileMessage.classList.toggle("error", type === "error");
        customerProfileMessage.classList.toggle("success", type === "success");
    }

    function showCustomerProfileForm(editing) {
        customerProfileFormPanel.hidden = false;
        customerProfileFormTitle.textContent = editing ? "Edit Customer Profile" : "Register Customer";
        saveCustomerProfileButton.textContent = editing ? "Save Changes" : "Register Customer";
        cancelCustomerProfileEditButton.hidden = !editing;
        customerProfileNameInput.value = editing ? activeCustomer.name : "";
        customerProfileEmailInput.value = editing ? activeCustomer.email : "";
        setProfileMessage("", "");
    }

    function showUnregisteredCustomer() {
        activeCustomer = null;
        verifiedWasteBatch = null;
        verifiedWasteDustbin = null;
        invalidateDustbinLocationCheck("Verify a purchased product and an active dustbin to check proximity.");
        wastePurchaseTransactionSelect.replaceChildren(new Option("Verify a Product QR first", ""));
        wastePurchaseTransactionSelect.disabled = true;
        wasteProductResult.hidden = true;
        wasteDustbinResult.hidden = true;
        customerProfileDisplay.hidden = true;
        customerHeaderName.textContent = "Customer";
        customerName.textContent = "";
        customerId.textContent = "";
        customerEmail.textContent = "";
        customerMemberSince.textContent = "";
        customerQrCode.replaceChildren();
        customerQrMessage.textContent = "Register to generate your personal QR code.";
        customerQrMessage.classList.remove("error");
        downloadCustomerQrButton.disabled = true;
        showCustomerProfileForm(false);
        renderPurchaseHistory();
        renderDisposalHistory();
        updateDisposalControls();
        refreshCivicDeadlineState();
    }

    function saveCustomerProfile(event) {
        event.preventDefault();
        const name = customerProfileNameInput.value.trim();
        const email = customerProfileEmailInput.value.trim();
        customerProfileNameInput.value = name;
        customerProfileEmailInput.value = email;

        if (!name) {
            setProfileMessage("Enter your full name.", "error");
            customerProfileNameInput.focus();
            return;
        }
        if (!isValidEmail(email) || !customerProfileEmailInput.checkValidity()) {
            setProfileMessage("Enter a valid email address.", "error");
            customerProfileEmailInput.focus();
            return;
        }

        const editing = activeCustomer !== null;
        try {
            const storedProfile = readCustomerProfile();
            let profile;
            if (editing) {
                if (!storedProfile || storedProfile.customerId !== activeCustomer.customerId) {
                    throw new Error("The Customer profile changed. Reload the page before saving.");
                }
                profile = { ...storedProfile, name, email };
            } else {
                if (storedProfile) {
                    const sameEmail = storedProfile.email.trim().toLowerCase() === email.toLowerCase();
                    setProfileMessage(
                        sameEmail
                            ? "A Customer with this email is already registered in this browser."
                            : "A demo Customer profile is already registered in this browser.",
                        "error"
                    );
                    return;
                }
                const customerIdValue = createCustomerId();
                profile = {
                    customerId: customerIdValue,
                    qrIdentifier: createQrIdentifier(customerIdValue),
                    name,
                    email,
                    memberSince: new Date().toISOString()
                };
            }

            localStorage.setItem(customerProfileStorageKey, JSON.stringify(profile));
            displayCustomerProfile(profile);
            setProfileMessage(
                editing ? "Customer profile updated successfully." : "Customer registered successfully.",
                "success"
            );
        } catch (error) {
            setProfileMessage(`Could not save your Customer profile: ${getErrorMessage(error)}`, "error");
        }
    }

    function formatCurrency(amount) {
        return `₹ ${amount.toFixed(2)}`;
    }

    function formatPurchaseDate(value) {
        const date = new Date(value);
        return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString();
    }

    function formatExpiryDate(value) {
        if (!isValidCalendarDate(value)) {
            return typeof value === "string" && value.trim()
                ? "Invalid expiry date"
                : "Expiry date unavailable";
        }
        const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
        return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])).toLocaleDateString();
    }

    function setWasteMessage(element, message, isError) {
        element.textContent = message;
        element.classList.toggle("error", isError);
        element.classList.toggle("success", !isError);
    }

    function setDustbinProximityMessage(message, state) {
        wasteDustbinProximity.textContent = message;
        wasteDustbinProximity.classList.toggle("error", state === "error");
        wasteDustbinProximity.classList.toggle("success", state === "success");
    }

    function getWasteIdentifier(value, kind) {
        const identifier = value.trim();
        const prefix = kind === "product" ? "ECOTRACK:BATCH:" : "ECOTRACK:DUSTBIN:";
        if (identifier.toUpperCase().startsWith(prefix)) {
            const id = identifier.slice(prefix.length).trim();
            if (!id) {
                throw new Error(`The ${kind} QR identifier is incomplete.`);
            }
            return id;
        }
        if (identifier.toUpperCase().startsWith("ECOTRACK:")) {
            throw new Error(`This is not a valid ${kind} QR identifier.`);
        }
        if (!identifier) {
            throw new Error(`Enter or scan a ${kind === "product" ? "Batch ID" : "Dustbin ID"}.`);
        }
        return identifier;
    }

    function buildDisposalAllocations(transactions, disposals) {
        const transactionsById = new Map();
        const quantitiesByTransaction = new Map();
        const recordsByTransaction = new Map();
        const transactionIdsByDisposal = new Map();

        transactions.forEach(transaction => {
            if (transactionsById.has(transaction.transactionId)) {
                throw new Error("Purchase history contains duplicate transaction IDs.");
            }
            transactionsById.set(transaction.transactionId, transaction);
            quantitiesByTransaction.set(transaction.transactionId, 0);
            recordsByTransaction.set(transaction.transactionId, []);
        });

        function addAllocation(disposal, transaction, quantity) {
            const currentQuantity = quantitiesByTransaction.get(transaction.transactionId) || 0;
            const nextQuantity = currentQuantity + quantity;
            if (!Number.isSafeInteger(nextQuantity) || nextQuantity > transaction.quantity) {
                throw new Error(`Recorded disposal quantity exceeds purchase ${transaction.transactionId}.`);
            }
            quantitiesByTransaction.set(transaction.transactionId, nextQuantity);
            recordsByTransaction.get(transaction.transactionId).push({
                disposalId: disposal.disposalId,
                quantity,
                disposalDate: disposal.disposalDate
            });
            const assignedTransactions = transactionIdsByDisposal.get(disposal.disposalId) || [];
            assignedTransactions.push({
                transactionId: transaction.transactionId,
                quantity
            });
            transactionIdsByDisposal.set(disposal.disposalId, assignedTransactions);
        }

        const legacyDisposals = [];
        disposals.forEach(disposal => {
            if (!disposal.purchaseTransactionId) {
                legacyDisposals.push(disposal);
                return;
            }

            const transaction = transactionsById.get(disposal.purchaseTransactionId);
            if (
                !transaction ||
                transaction.customerId !== disposal.customerId ||
                transaction.productId !== disposal.productId ||
                transaction.batchId.toLowerCase() !== disposal.batchId.toLowerCase()
            ) {
                throw new Error(`Disposal ${disposal.disposalId} is not linked to its matching purchase.`);
            }
            addAllocation(disposal, transaction, disposal.quantity);
        });

        const compareTransactions = (first, second) =>
            new Date(first.purchaseDate).getTime() - new Date(second.purchaseDate).getTime() ||
            first.transactionId.localeCompare(second.transactionId);
        legacyDisposals.sort((first, second) =>
            new Date(first.disposalDate).getTime() - new Date(second.disposalDate).getTime() ||
            first.disposalId.localeCompare(second.disposalId)
        );

        legacyDisposals.forEach(disposal => {
            let unassignedQuantity = disposal.quantity;
            const matchingTransactions = transactions
                .filter(transaction =>
                    transaction.customerId === disposal.customerId &&
                    transaction.productId === disposal.productId &&
                    transaction.batchId.toLowerCase() === disposal.batchId.toLowerCase() &&
                    new Date(transaction.purchaseDate).getTime() <= new Date(disposal.disposalDate).getTime()
                )
                .sort(compareTransactions);

            matchingTransactions.forEach(transaction => {
                if (unassignedQuantity === 0) {
                    return;
                }
                const assignedQuantity = quantitiesByTransaction.get(transaction.transactionId) || 0;
                const availableQuantity = transaction.quantity - assignedQuantity;
                if (availableQuantity <= 0) {
                    return;
                }
                const quantity = Math.min(unassignedQuantity, availableQuantity);
                addAllocation(disposal, transaction, quantity);
                unassignedQuantity -= quantity;
            });

            if (unassignedQuantity > 0) {
                throw new Error(`Legacy disposal ${disposal.disposalId} cannot be matched to a purchase.`);
            }
        });

        return { quantitiesByTransaction, recordsByTransaction, transactionIdsByDisposal };
    }

    function getPurchasesForBatch(batchId, transactions, disposals) {
        const matchingPurchases = transactions.filter(transaction =>
            transaction.customerId === activeCustomer.customerId &&
            transaction.batchId.toLowerCase() === batchId.toLowerCase()
        );
        if (matchingPurchases.length === 0) {
            throw new Error("This batch does not appear in your purchase history.");
        }

        const productIds = new Set(matchingPurchases.map(transaction => transaction.productId));
        if (productIds.size !== 1) {
            throw new Error("This batch is associated with inconsistent product records.");
        }

        const allocations = buildDisposalAllocations(transactions, disposals);
        return matchingPurchases.map(transaction => {
            const disposedQuantity = allocations.quantitiesByTransaction.get(transaction.transactionId) || 0;
            return {
                ...transaction,
                disposedQuantity,
                remainingQuantity: transaction.quantity - disposedQuantity
            };
        });
    }

    function getSelectedWastePurchase() {
        if (!verifiedWasteBatch || !verifiedWasteBatch.selectedTransactionId) {
            return null;
        }
        return verifiedWasteBatch.purchases.find(purchase =>
            purchase.transactionId === verifiedWasteBatch.selectedTransactionId
        ) || null;
    }

    function updateSelectedWastePurchase(checkLocation) {
        const purchase = getSelectedWastePurchase();
        wasteProductResultFields.remaining.textContent = purchase
            ? String(purchase.remainingQuantity)
            : "Select a purchase transaction";
        if (checkLocation !== false && verifiedWasteDustbin) {
            if (purchase && purchase.remainingQuantity > 0) {
                checkDustbinProximity(verifiedWasteDustbin);
            } else {
                invalidateDustbinLocationCheck(
                    purchase
                        ? "No pending quantity remains for this purchase."
                        : "Select a purchase transaction to check proximity."
                );
                updateDisposalControls();
            }
        } else {
            updateDisposalControls();
        }
    }

    function updateDisposalControls() {
        const selectedPurchase = getSelectedWastePurchase();
        const hasProduct = Boolean(activeCustomer && selectedPurchase);
        const hasDustbin = Boolean(verifiedWasteDustbin && dustbinProximityAllowed);
        const remaining = hasProduct ? selectedPurchase.remainingQuantity : 0;
        disposalQuantityInput.max = String(remaining);
        const canEnterQuantity = hasProduct && hasDustbin && remaining > 0;
        disposalQuantityInput.disabled = !canEnterQuantity;
        if (!canEnterQuantity) {
            disposalQuantityInput.value = "";
        }

        const quantity = Number(disposalQuantityInput.value);
        const validQuantity = Number.isSafeInteger(quantity) && quantity > 0 && quantity <= remaining;
        confirmDisposalButton.disabled = !canEnterQuantity || !validQuantity || disposalInProgress;

        if (disposalInProgress) {
            setWasteMessage(disposalMessage, "Saving disposal record...", false);
        } else if (!hasProduct || !verifiedWasteDustbin) {
            setWasteMessage(disposalMessage, "Verify a purchased product batch and an active dustbin first.", false);
        } else if (remaining === 0) {
            setWasteMessage(disposalMessage, "No undisposed quantity remains for this batch.", false);
        } else if (dustbinLocationCheckInProgress) {
            setWasteMessage(disposalMessage, "Checking your location...", false);
        } else if (!dustbinProximityAllowed) {
            setWasteMessage(disposalMessage, "Verify that you are within range of the selected dustbin.", false);
        } else if (!validQuantity) {
            setWasteMessage(disposalMessage, `Enter a whole quantity from 1 to ${remaining}.`, false);
        } else {
            setWasteMessage(disposalMessage, "Confirm to record this self-reported disposal.", false);
        }
    }

    function invalidateDustbinLocationCheck(message) {
        dustbinLocationCheckSequence += 1;
        dustbinLocationCheckInProgress = false;
        dustbinProximityAllowed = false;
        if (message) {
            setDustbinProximityMessage(message, "");
        }
    }

    function verifyWasteBatch(identifier, checkLocation) {
        if (checkLocation !== false) {
            invalidateDustbinLocationCheck("Verify a purchased product and an active dustbin to check proximity.");
        }
        verifiedWasteBatch = null;
        wastePurchaseTransactionSelect.replaceChildren();
        wastePurchaseTransactionSelect.disabled = true;
        wastePurchaseTransactionSelect.add(new Option("Verify a Product QR first", ""));
        wasteProductResult.hidden = true;
        disposalQuantityInput.value = "";
        updateDisposalControls();

        try {
            if (!activeCustomer) {
                throw new Error("Register or load a Customer profile before recording a disposal.");
            }
            const batchId = getWasteIdentifier(identifier, "product");
            const transactions = readTransactions();
            const disposals = readDisposals();
            const purchases = getPurchasesForBatch(batchId, transactions, disposals);
            verifiedWasteBatch = {
                batchId: purchases[0].batchId,
                purchases,
                selectedTransactionId: ""
            };
            wastePurchaseTransactionSelect.replaceChildren();
            if (purchases.length > 1) {
                wastePurchaseTransactionSelect.add(new Option("Select a purchase transaction", ""));
            }
            purchases.forEach(purchase => {
                const option = new Option(
                    `${purchase.transactionId} · ${purchase.quantity} packet(s) · ${purchase.remainingQuantity} remaining · expiry ${purchase.expiryDate || "not provided"}`,
                    purchase.transactionId
                );
                wastePurchaseTransactionSelect.add(option);
            });
            if (purchases.length === 1) {
                verifiedWasteBatch.selectedTransactionId = purchases[0].transactionId;
                wastePurchaseTransactionSelect.value = purchases[0].transactionId;
                wastePurchaseTransactionSelect.disabled = true;
            } else {
                wastePurchaseTransactionSelect.disabled = false;
            }
            wasteProductResultFields.productName.textContent = purchases[0].productName;
            wasteProductResultFields.productId.textContent = purchases[0].productId;
            wasteProductResultFields.batchId.textContent = purchases[0].batchId;
            wasteProductResult.hidden = false;
            updateSelectedWastePurchase(checkLocation !== false);
            setWasteMessage(
                wasteProductMessage,
                purchases.length > 1
                    ? "Purchased batch verified. Select the original purchase transaction."
                    : purchases[0].remainingQuantity > 0
                        ? "Purchased batch verified for this Customer."
                        : "Batch verified, but no undisposed quantity remains.",
                false
            );
        } catch (error) {
            setWasteMessage(wasteProductMessage, getErrorMessage(error), true);
        }
        updateDisposalControls();
    }

    function setNearbyDustbinsMessage(message, isError) {
        nearbyDustbinsMessage.textContent = message;
        nearbyDustbinsMessage.classList.toggle("error", isError);
    }

    function setNearbyMapStatus(message, state) {
        nearbyMapStatus.textContent = message;
        nearbyMapStatus.classList.toggle("error", state === "error");
        nearbyMapStatus.classList.toggle("success", state === "success");
    }

    function addOpenStreetMapTiles(map) {
        if (window.location.protocol === "file:") {
            setNearbyMapStatus(
                "Open this page from localhost (for example, VS Code Live Server) to load OpenStreetMap tiles. The file:// protocol cannot send the required HTTP Referer.",
                "error"
            );
            return;
        }

        let tileErrorSeen = false;
        const tiles = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
            maxZoom: 19,
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        });
        tiles.on("loading", () => {
            tileErrorSeen = false;
            setNearbyMapStatus("Loading OpenStreetMap tiles...", "");
        });
        tiles.on("tileerror", () => {
            if (tileErrorSeen) {
                return;
            }
            tileErrorSeen = true;
            setNearbyMapStatus(
                "Map tiles could not be loaded. Check network access and ensure this page is served from localhost or HTTPS with its Referer intact.",
                "error"
            );
        });
        tiles.on("load", () => {
            if (!tileErrorSeen) {
                setNearbyMapStatus("Map tiles loaded.", "success");
            }
        });
        tiles.addTo(map);
    }

    function getDistanceMeters(firstCoordinates, secondCoordinates) {
        const toRadians = degrees => degrees * Math.PI / 180;
        const latitudeDifference = toRadians(secondCoordinates.latitude - firstCoordinates.latitude);
        const longitudeDifference = toRadians(secondCoordinates.longitude - firstCoordinates.longitude);
        const firstLatitude = toRadians(firstCoordinates.latitude);
        const secondLatitude = toRadians(secondCoordinates.latitude);
        const haversine = Math.sin(latitudeDifference / 2) ** 2 +
            Math.cos(firstLatitude) * Math.cos(secondLatitude) *
            Math.sin(longitudeDifference / 2) ** 2;
        const boundedHaversine = Math.min(1, Math.max(0, haversine));
        return 6371000 * 2 * Math.atan2(
            Math.sqrt(boundedHaversine),
            Math.sqrt(1 - boundedHaversine)
        );
    }

    function isValidCoordinatePair(coordinates) {
        return Boolean(coordinates) &&
            Number.isFinite(coordinates.latitude) &&
            coordinates.latitude >= -90 && coordinates.latitude <= 90 &&
            Number.isFinite(coordinates.longitude) &&
            coordinates.longitude >= -180 && coordinates.longitude <= 180;
    }

    function checkDustbinProximity(dustbin) {
        const requestSequence = ++dustbinLocationCheckSequence;
        const selectedPurchase = getSelectedWastePurchase();
        dustbinProximityAllowed = false;

        const finishWithoutRequest = (status, message, state) => {
            dustbinLocationCheckInProgress = false;
            setDustbinProximityMessage(message, state);
            updateDisposalControls();
            return Promise.resolve(status);
        };

        if (!activeCustomer || !selectedPurchase || selectedPurchase.remainingQuantity <= 0) {
            return finishWithoutRequest(
                "unavailable",
                "Verify a purchased product with pending quantity first.",
                ""
            );
        }
        if (!dustbin || !isValidCoordinatePair(dustbin)) {
            console.error("EcoTrack proximity check cannot use dustbin coordinates:", dustbin);
            return finishWithoutRequest(
                "unavailable",
                "Unable to get an accurate location. Please retry.",
                "error"
            );
        }
        if (window.isSecureContext === false) {
            console.error("EcoTrack geolocation requires HTTPS or localhost.");
            return finishWithoutRequest(
                "unavailable",
                "Unable to get an accurate location. Please retry.",
                "error"
            );
        }
        if (
            !navigator.geolocation ||
            typeof navigator.geolocation.getCurrentPosition !== "function"
        ) {
            console.error("EcoTrack geolocation is not supported by this browser.");
            return finishWithoutRequest(
                "unavailable",
                "Unable to get an accurate location. Please retry.",
                "error"
            );
        }

        dustbinLocationCheckInProgress = true;
        setDustbinProximityMessage("Checking your location...", "");
        updateDisposalControls();

        return new Promise(resolve => {
            let completed = false;
            let attempts = 0;
            let lastStatus = "unavailable";
            const finish = status => {
                if (completed) {
                    return;
                }
                completed = true;
                if (requestSequence !== dustbinLocationCheckSequence) {
                    resolve("stale");
                    return;
                }

                dustbinLocationCheckInProgress = false;
                dustbinProximityAllowed = status === "allowed";
                const message = status === "allowed"
                    ? "Disposal Allowed"
                    : status === "outside"
                        ? "Move Closer to Dustbin"
                        : status === "permission-denied"
                            ? "Please allow location access."
                            : "Unable to get an accurate location. Please retry.";
                setDustbinProximityMessage(
                    message,
                    status === "allowed" ? "success" : "error"
                );
                updateDisposalControls();
                resolve(status);
            };

            const requestLocation = () => {
                if (requestSequence !== dustbinLocationCheckSequence) {
                    finish("stale");
                    return;
                }

                attempts += 1;
                try {
                    navigator.geolocation.getCurrentPosition(
                        position => {
                            if (requestSequence !== dustbinLocationCheckSequence) {
                                finish("stale");
                                return;
                            }

                            const coordinates = position && position.coords;
                            if (
                                !isValidCoordinatePair(coordinates) ||
                                !Number.isFinite(coordinates.accuracy) ||
                                coordinates.accuracy < 0
                            ) {
                                console.warn("EcoTrack received invalid customer coordinates:", coordinates);
                                retryOrFinish();
                                return;
                            }

                            const distance = getDistanceMeters(coordinates, {
                                latitude: dustbin.latitude,
                                longitude: dustbin.longitude
                            });
                            console.debug("EcoTrack proximity location check:", {
                                attempt: attempts,
                                customerCoordinates: {
                                    latitude: coordinates.latitude,
                                    longitude: coordinates.longitude
                                },
                                dustbinCoordinates: {
                                    latitude: dustbin.latitude,
                                    longitude: dustbin.longitude
                                },
                                distanceMeters: distance,
                                accuracyMeters: coordinates.accuracy
                            });

                            if (
                                coordinates.accuracy <= maximumLocationAccuracyMeters &&
                                distance + coordinates.accuracy <= disposalRadiusMeters
                            ) {
                                finish("allowed");
                            } else if (
                                coordinates.accuracy <= maximumLocationAccuracyMeters &&
                                distance - coordinates.accuracy > disposalRadiusMeters
                            ) {
                                lastStatus = "outside";
                                retryOrFinish();
                            } else {
                                retryOrFinish();
                            }
                        },
                        error => {
                            console.warn("EcoTrack customer geolocation error:", {
                                code: error.code,
                                message: error.message,
                                attempt: attempts
                            });
                            if (error.code === 1) {
                                finish("permission-denied");
                            } else {
                                retryOrFinish();
                            }
                        },
                        { enableHighAccuracy: true, timeout: 30000, maximumAge: 0 }
                    );
                } catch (error) {
                    console.warn("EcoTrack customer geolocation request failed:", error);
                    retryOrFinish();
                }
            };

            const retryOrFinish = () => {
                if (attempts < maximumLocationAttempts) {
                    window.setTimeout(requestLocation, locationRetryDelayMilliseconds);
                } else {
                    finish(lastStatus);
                }
            };

            requestLocation();
        });
    }

    function getDustbinColor(wasteType) {
        const colors = {
            plastic: "#2563eb",
            paper: "#a16207",
            organic: "#15803d",
            metal: "#64748b",
            glass: "#7c3aed",
            general: "#475569",
            other: "#db2777"
        };
        return colors[wasteType.trim().toLowerCase()] || "#14532d";
    }

    function createDustbinPopup(dustbin) {
        const popup = document.createElement("div");
        const name = document.createElement("strong");
        name.textContent = getDustbinLocationName(dustbin);
        const details = document.createElement("p");
        details.textContent = `${dustbin.dustbinId} · ${dustbin.wasteType}`;
        popup.append(name, details);
        return popup;
    }

    function renderNearbyDustbins() {
        if (nearbyDustbinLayer) {
            nearbyDustbinLayer.clearLayers();
        }
        nearbyDustbinsList.replaceChildren();

        let allDustbins;
        try {
            allDustbins = readDustbins();
        } catch (error) {
            setNearbyDustbinsMessage(`Could not load registered dustbins: ${getErrorMessage(error)}`, true);
            return;
        }

        const activeDustbins = allDustbins.filter(dustbin => dustbin.active);
        const mappedDustbins = activeDustbins.filter(dustbin =>
            Number.isFinite(dustbin.latitude) && Number.isFinite(dustbin.longitude)
        );

        if (nearbyDustbinLayer) {
            mappedDustbins.forEach(dustbin => {
                const color = getDustbinColor(dustbin.wasteType);
                L.circleMarker([dustbin.latitude, dustbin.longitude], {
                    radius: 9,
                    color,
                    weight: 2,
                    fillColor: color,
                    fillOpacity: 0.85
                })
                    .bindPopup(createDustbinPopup(dustbin))
                    .addTo(nearbyDustbinLayer);
            });

            if (!hasFittedNearbyMap && mappedDustbins.length > 0) {
                const points = mappedDustbins.map(dustbin =>
                    [dustbin.latitude, dustbin.longitude]
                );
                if (points.length === 1) {
                    nearbyMap.setView(points[0], 13);
                } else {
                    nearbyMap.fitBounds(points, { padding: [24, 24], maxZoom: 13 });
                }
                hasFittedNearbyMap = true;
            }
        }

        const selectedWasteType = nearbyWasteTypeSelect.value.toLowerCase();
        const suitableDustbins = activeDustbins
            .filter(dustbin =>
                selectedWasteType === "all" ||
                dustbin.wasteType.toLowerCase() === selectedWasteType
            )
            .map(dustbin => {
                const hasCoordinates = Number.isFinite(dustbin.latitude) &&
                    Number.isFinite(dustbin.longitude);
                const distance = customerCoordinates && hasCoordinates
                    ? getDistanceMeters(customerCoordinates, {
                        latitude: dustbin.latitude,
                        longitude: dustbin.longitude
                    })
                    : null;
                return { dustbin, distance };
            })
            .sort((first, second) => {
                if (first.distance !== null && second.distance !== null) {
                    return first.distance - second.distance;
                }
                if (first.distance !== null) {
                    return -1;
                }
                if (second.distance !== null) {
                    return 1;
                }
                return getDustbinLocationName(first.dustbin)
                    .localeCompare(getDustbinLocationName(second.dustbin));
            });

        if (suitableDustbins.length === 0) {
            const item = document.createElement("li");
            item.textContent = activeDustbins.length === 0
                ? "No active dustbins are registered."
                : "No active dustbins match this waste type.";
            nearbyDustbinsList.appendChild(item);
        } else {
            suitableDustbins.forEach(({ dustbin }) => {
                const item = document.createElement("li");
                item.className = "nearby-dustbin-item";
                const dot = document.createElement("span");
                dot.className = "nearby-dustbin-dot";
                dot.style.setProperty("--bin-color", getDustbinColor(dustbin.wasteType));
                dot.setAttribute("aria-hidden", "true");
                const details = document.createElement("div");
                const name = document.createElement("strong");
                name.textContent = `${getDustbinLocationName(dustbin)} (${dustbin.dustbinId})`;
                const type = document.createElement("p");
                type.textContent = `Waste type: ${dustbin.wasteType}`;
                details.append(name, type);
                item.append(dot, details);
                nearbyDustbinsList.appendChild(item);
            });
        }

        if (activeDustbins.length === 0) {
            setNearbyDustbinsMessage(
                nearbyMapUnavailable
                    ? "No active dustbins are currently registered. The map library is unavailable."
                    : "No active dustbins are currently registered.",
                nearbyMapUnavailable
            );
        } else {
            const unmappedCount = activeDustbins.length - mappedDustbins.length;
            const baseMessage = customerCoordinates
                ? "Suitable dustbins are sorted by proximity."
                : "Find your location to see suitable dustbins nearby.";
            const mapMessage = unmappedCount > 0
                ? ` ${unmappedCount} active dustbin(s) do not have a map location.`
                : "";
            const libraryMessage = nearbyMapUnavailable
                ? " Map unavailable; check your internet connection."
                : "";
            setNearbyDustbinsMessage(`${baseMessage}${mapMessage}${libraryMessage}`, nearbyMapUnavailable);
        }
    }

    function initializeNearbyDustbinsMap() {
        if (nearbyMap) {
            nearbyMap.invalidateSize();
            renderNearbyDustbins();
            return;
        }

        if (!nearbyDustbinsMapElement) {
            return;
        }

        if (typeof L === "undefined") {
            nearbyMapUnavailable = true;
            setNearbyMapStatus("The map library could not be loaded.", "error");
            setNearbyDustbinsMessage(
                "The map library could not be loaded. The dustbin list may still be available; check your internet connection.",
                true
            );
            renderNearbyDustbins();
            return;
        }

        nearbyMap = L.map(nearbyDustbinsMapElement).setView([20.5937, 78.9629], 5);
        nearbyDustbinLayer = L.layerGroup().addTo(nearbyMap);
        renderNearbyDustbins();
        addOpenStreetMapTiles(nearbyMap);
    }

    function findCustomerLocation() {
        if (!navigator.geolocation) {
            setNearbyDustbinsMessage(
                "Your location is unavailable. You can still browse active dustbins.",
                true
            );
            return;
        }

        findMyLocationButton.disabled = true;
        setNearbyDustbinsMessage("Requesting location permission...", false);
        navigator.geolocation.getCurrentPosition(
            position => {
                findMyLocationButton.disabled = false;
                customerCoordinates = {
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude
                };
                if (nearbyMap) {
                    if (!customerLocationMarker) {
                        customerLocationMarker = L.circleMarker(
                            [customerCoordinates.latitude, customerCoordinates.longitude],
                            {
                                radius: 8,
                                color: "#1d4ed8",
                                weight: 3,
                                fillColor: "#60a5fa",
                                fillOpacity: 1
                            }
                        ).addTo(nearbyMap);
                        customerLocationMarker.bindPopup("Your current location");
                    } else {
                        customerLocationMarker.setLatLng([
                            customerCoordinates.latitude,
                            customerCoordinates.longitude
                        ]);
                    }
                    nearbyMap.setView(
                        [customerCoordinates.latitude, customerCoordinates.longitude],
                        13
                    );
                }
                renderNearbyDustbins();
            },
            error => {
                findMyLocationButton.disabled = false;
                const message = error.code === error.PERMISSION_DENIED
                    ? "Location permission was denied. Active dustbins remain available."
                    : error.code === error.POSITION_UNAVAILABLE
                        ? "Your location is unavailable. Active dustbins remain available."
                        : "Location lookup timed out. Active dustbins remain available.";
                setNearbyDustbinsMessage(message, true);
            },
            { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
        );
    }

    function verifyWasteDustbin(identifier, checkLocation) {
        if (checkLocation !== false) {
            invalidateDustbinLocationCheck("Verify a purchased product and an active dustbin to check proximity.");
        }
        verifiedWasteDustbin = null;
        wasteDustbinResult.hidden = true;
        updateDisposalControls();

        try {
            const dustbinId = getWasteIdentifier(identifier, "dustbin");
            const dustbin = readDustbins().find(item =>
                item.dustbinId.toLowerCase() === dustbinId.toLowerCase()
            );
            if (!dustbin) {
                throw new Error("This Dustbin ID is not registered.");
            }
            if (!dustbin.active) {
                throw new Error("This dustbin is inactive and cannot be used.");
            }

            verifiedWasteDustbin = dustbin;
            wasteDustbinResultFields.dustbinId.textContent = dustbin.dustbinId;
            wasteDustbinResultFields.location.textContent = getDustbinLocationName(dustbin);
            wasteDustbinResultFields.wasteType.textContent = dustbin.wasteType;
            wasteDustbinResult.hidden = false;
            setWasteMessage(wasteDustbinMessage, "Active dustbin verified.", false);
            const selectedPurchase = getSelectedWastePurchase();
            if (
                checkLocation !== false &&
                selectedPurchase &&
                selectedPurchase.remainingQuantity > 0
            ) {
                checkDustbinProximity(dustbin);
            } else if (checkLocation !== false) {
                setDustbinProximityMessage(
                    selectedPurchase
                        ? "No pending quantity remains for this purchase."
                        : verifiedWasteBatch
                            ? "Select a purchase transaction to check proximity."
                            : "Verify a purchased Product QR first.",
                    ""
                );
            }
        } catch (error) {
            setDustbinProximityMessage(
                "Verify a purchased product and an active dustbin to check proximity.",
                ""
            );
            setWasteMessage(wasteDustbinMessage, getErrorMessage(error), true);
        }
        updateDisposalControls();
    }

    function renderDisposalHistory() {
        customerDisposalHistoryBody.replaceChildren();
        if (!activeCustomer) {
            customerDisposalCount.textContent = "0";
            customerScoreDisposals.textContent = "0";
            const row = document.createElement("tr");
            const cell = document.createElement("td");
            cell.colSpan = 11;
            cell.textContent = "Register a Customer profile to view disposal history.";
            row.appendChild(cell);
            customerDisposalHistoryBody.appendChild(row);
            return;
        }

        try {
            const transactions = readTransactions();
            const allDisposals = readDisposals();
            const allocations = buildDisposalAllocations(transactions, allDisposals);
            const disposals = allDisposals
                .filter(disposal => disposal.customerId === activeCustomer.customerId)
                .sort((first, second) => second.disposalDate.localeCompare(first.disposalDate));
            customerDisposalCount.textContent = String(disposals.length);
            customerScoreDisposals.textContent = String(disposals.length);

            if (disposals.length === 0) {
                const row = document.createElement("tr");
                const cell = document.createElement("td");
                cell.colSpan = 11;
                cell.textContent = "No disposal records yet.";
                row.appendChild(cell);
                customerDisposalHistoryBody.appendChild(row);
                return;
            }

            disposals.forEach(disposal => {
                const row = document.createElement("tr");
                const assignments = allocations.transactionIdsByDisposal.get(disposal.disposalId) || [];
                const transactionIds = assignments.map(assignment =>
                    `${assignment.transactionId} (${assignment.quantity})`
                );
                const disposalDate = getLocalDateKeyForTimestamp(disposal.disposalDate);
                const statuses = new Set(assignments.map(assignment => {
                    const transaction = transactions.find(item =>
                        item.transactionId === assignment.transactionId
                    );
                    if (!transaction || !isValidCalendarDate(transaction.expiryDate)) {
                        return "Expiry date unavailable";
                    }
                    return disposalDate <= transaction.expiryDate
                        ? "Disposal Recorded On Time"
                        : "Late Disposal Recorded";
                }));
                [
                    disposal.productName,
                    disposal.productId,
                    transactionIds.join(", "),
                    disposal.batchId,
                    String(disposal.quantity),
                    disposal.dustbinId,
                    disposal.dustbinLocation,
                    disposal.wasteType,
                    formatPurchaseDate(disposal.disposalDate),
                    disposal.reportType,
                    Array.from(statuses).join("; ")
                ].forEach(value => {
                    const cell = document.createElement("td");
                    cell.textContent = value;
                    row.appendChild(cell);
                });
                customerDisposalHistoryBody.appendChild(row);
            });
        } catch (error) {
            customerDisposalCount.textContent = "—";
            customerScoreDisposals.textContent = "—";
            const row = document.createElement("tr");
            const cell = document.createElement("td");
            cell.colSpan = 11;
            cell.textContent = `Could not load disposal history: ${getErrorMessage(error)}`;
            row.appendChild(cell);
            customerDisposalHistoryBody.appendChild(row);
        }
    }

    function formatCivicDate(value) {
        return isValidCalendarDate(value) ? formatExpiryDate(value) : "Expiry date unavailable";
    }

    function getCivicScoreLevel(score) {
        if (score >= 90) {
            return "Excellent Citizen";
        }
        if (score >= 70) {
            return "Responsible Citizen";
        }
        if (score >= 50) {
            return "Needs Improvement";
        }
        return "Poor Civic Score";
    }

    function createCivicPenaltyId(penalties) {
        const existingIds = new Set(penalties.map(penalty => penalty.penaltyId));
        let penaltyId;
        do {
            penaltyId = `CP-${createRandomToken(8)}`;
        } while (existingIds.has(penaltyId));
        return penaltyId;
    }

    function checkCivicDeadlines() {
        const transactions = readTransactions();
        const disposals = readDisposals();
        const allocations = buildDisposalAllocations(transactions, disposals);
        const todayKey = getTodayLocalDateKey();
        const expiredTransactions = [];

        transactions.forEach(transaction => {
            if (
                !isValidCalendarDate(transaction.expiryDate) ||
                todayKey <= transaction.expiryDate
            ) {
                return;
            }

            const onTimeQuantity = (allocations.recordsByTransaction.get(transaction.transactionId) || [])
                .reduce((total, disposal) => {
                    const disposalDate = getLocalDateKeyForTimestamp(disposal.disposalDate);
                    return disposalDate && disposalDate <= transaction.expiryDate
                        ? total + disposal.quantity
                        : total;
                }, 0);
            const overdueQuantity = transaction.quantity - onTimeQuantity;
            if (overdueQuantity > 0) {
                expiredTransactions.push({ transaction, overdueQuantity });
            }
        });

        if (expiredTransactions.length === 0) {
            return;
        }

        const latestPenalties = readCivicPenalties();
        const existingTransactionIds = new Set(
            latestPenalties.map(penalty => penalty.purchaseTransactionId)
        );
        const updatedPenalties = [...latestPenalties];
        expiredTransactions.forEach(({ transaction, overdueQuantity }) => {
            if (existingTransactionIds.has(transaction.transactionId)) {
                return;
            }

            const pointsDeducted = overdueQuantity * 5;
            if (!Number.isSafeInteger(pointsDeducted)) {
                throw new Error(`The penalty for ${transaction.transactionId} exceeds the supported range.`);
            }
            updatedPenalties.push({
                penaltyId: createCivicPenaltyId(updatedPenalties),
                penaltyType: "missed-disposal-reporting",
                purchaseTransactionId: transaction.transactionId,
                customerId: transaction.customerId,
                productId: transaction.productId,
                productName: transaction.productName,
                batchId: transaction.batchId,
                expiryDate: transaction.expiryDate,
                overdueQuantity,
                pointsDeducted,
                status: "active",
                createdAt: new Date().toISOString()
            });
            existingTransactionIds.add(transaction.transactionId);
        });

        if (updatedPenalties.length !== latestPenalties.length) {
            localStorage.setItem(penaltiesStorageKey, JSON.stringify(updatedPenalties));
        }
    }

    function getTransactionDisposalSummary(transaction, records, todayKey) {
        const expiryIsValid = isValidCalendarDate(transaction.expiryDate);
        const expiryDate = expiryIsValid ? transaction.expiryDate : "";
        const disposedQuantity = records.reduce((total, disposal) => total + disposal.quantity, 0);
        const onTimeQuantity = expiryIsValid
            ? records.reduce((total, disposal) => {
                const disposalDate = getLocalDateKeyForTimestamp(disposal.disposalDate);
                return disposalDate && disposalDate <= expiryDate
                    ? total + disposal.quantity
                    : total;
            }, 0)
            : 0;
        const lateQuantity = expiryIsValid
            ? records.reduce((total, disposal) => {
                const disposalDate = getLocalDateKeyForTimestamp(disposal.disposalDate);
                return disposalDate && disposalDate > expiryDate
                    ? total + disposal.quantity
                    : total;
            }, 0)
            : 0;
        const remainingQuantity = transaction.quantity - disposedQuantity;
        const deadlinePassed = expiryIsValid && todayKey > expiryDate;
        const overdueQuantity = deadlinePassed
            ? transaction.quantity - onTimeQuantity
            : 0;
        const pendingQuantity = !deadlinePassed ? remainingQuantity : 0;
        const daysUntilExpiry = expiryIsValid
            ? getCalendarDayNumber(expiryDate) - getCalendarDayNumber(todayKey)
            : null;

        let status;
        if (!expiryIsValid) {
            status = remainingQuantity > 0
                ? "Pending Disposal — expiry date unavailable"
                : "Disposal Recorded — expiry date unavailable";
        } else if (lateQuantity > 0) {
            status = "Late Disposal Recorded";
        } else if (deadlinePassed && overdueQuantity > 0) {
            status = "Overdue — Disposal Not Recorded";
        } else if (remainingQuantity === 0) {
            status = "Disposal Recorded On Time";
        } else if (daysUntilExpiry <= 3) {
            status = "Deadline Approaching";
        } else {
            status = "Pending Disposal";
        }

        return {
            transaction,
            disposedQuantity,
            onTimeQuantity,
            lateQuantity,
            remainingQuantity,
            pendingQuantity,
            overdueQuantity,
            daysUntilExpiry,
            expiryIsValid,
            status
        };
    }

    function renderCivicPenaltyHistory(penalties) {
        customerCivicHistoryBody.replaceChildren();
        if (penalties.length === 0) {
            const row = document.createElement("tr");
            const cell = document.createElement("td");
            cell.colSpan = 6;
            cell.textContent = "No missed disposal reporting penalties have been recorded.";
            row.appendChild(cell);
            customerCivicHistoryBody.appendChild(row);
            return;
        }

        penalties.slice().sort((first, second) =>
            second.createdAt.localeCompare(first.createdAt)
        ).forEach(penalty => {
            const row = document.createElement("tr");
            const values = [
                penalty.purchaseTransactionId,
                penalty.productName,
                String(penalty.overdueQuantity),
                formatCivicDate(penalty.expiryDate),
                String(penalty.pointsDeducted)
            ];
            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });
            const statusCell = document.createElement("td");
            const status = document.createElement("span");
            status.className = `civic-violation-status civic-penalty-status ${penalty.status === "reversed" ? "reversed" : ""}`;
            status.textContent = penalty.status === "active"
                ? "Active missed disposal reporting penalty"
                : `Reversed — ${penalty.reversalNote}`;
            statusCell.appendChild(status);
            row.appendChild(statusCell);
            customerCivicHistoryBody.appendChild(row);
        });
    }

    function renderPendingDisposalReminders(summaries) {
        const purchasedPackets = summaries.reduce(
            (total, item) => total + item.transaction.quantity,
            0
        );
        const onTimeQuantity = summaries.reduce((total, item) => total + item.onTimeQuantity, 0);
        const pendingQuantity = summaries.reduce((total, item) => total + item.pendingQuantity, 0);
        const overdueQuantity = summaries.reduce((total, item) => total + item.overdueQuantity, 0);
        const pendingTransactions = summaries.filter(item => item.pendingQuantity > 0);
        if (![purchasedPackets, onTimeQuantity, pendingQuantity, overdueQuantity]
            .every(Number.isSafeInteger)) {
            throw new Error("Civic Score packet totals exceed the supported range.");
        }

        civicPurchasedPackets.textContent = String(purchasedPackets);
        civicOnTimeDisposalQuantity.textContent = String(onTimeQuantity);
        pendingDisposalCount.textContent = String(pendingTransactions.length);
        pendingDisposalUnits.textContent = String(pendingQuantity);
        overdueDisposalUnits.textContent = String(overdueQuantity);
        pendingDisposalList.replaceChildren();
        if (summaries.length === 0) {
            const item = document.createElement("li");
            item.textContent = "No purchases or disposal deadlines are available.";
            pendingDisposalList.appendChild(item);
        } else {
            summaries.sort((first, second) => {
                if (!first.expiryIsValid) {
                    return second.expiryIsValid ? 1 : 0;
                }
                if (!second.expiryIsValid) {
                    return -1;
                }
                return first.transaction.expiryDate.localeCompare(second.transaction.expiryDate) ||
                    first.transaction.transactionId.localeCompare(second.transaction.transactionId);
            }).forEach(item => {
                const reminder = document.createElement("li");
                const deadlineText = item.expiryIsValid
                    ? `${formatCivicDate(item.transaction.expiryDate)}${item.daysUntilExpiry >= 0
                        ? ` (${item.daysUntilExpiry} day(s) remaining)`
                        : " (deadline passed)"}`
                    : "Expiry date unavailable";
                reminder.textContent =
                    `${item.transaction.transactionId} · ${item.transaction.productName} · ` +
                    `${item.status} · Pending ${item.pendingQuantity}, on time ${item.onTimeQuantity}, ` +
                    `overdue ${item.overdueQuantity} packet(s) · Deadline: ${deadlineText}`;
                pendingDisposalList.appendChild(reminder);
            });
        }
    }

    function renderCivicDashboard() {
        if (!activeCustomer) {
            civicScoreValue.textContent = "—";
            dashboardCivicScore.textContent = "—";
            civicScoreLevel.textContent = "Register Customer profile";
            totalCivicPointsDeducted.textContent = "0";
            civicPurchasedPackets.textContent = "0";
            civicOnTimeDisposalQuantity.textContent = "0";
            customerScoreDisposals.textContent = "0";
            pendingDisposalCount.textContent = "0";
            pendingDisposalUnits.textContent = "0";
            overdueDisposalUnits.textContent = "0";
            civicScoreProgress.style.width = "0%";
            civicScoreMeter.setAttribute("aria-valuenow", "0");
            civicScoreMeter.setAttribute("aria-valuetext", "No active Customer profile");
            pendingDisposalList.replaceChildren();
            customerCivicHistoryBody.replaceChildren();
            const pendingRow = document.createElement("li");
            pendingRow.textContent = "Register a Customer profile to view disposal reminders.";
            pendingDisposalList.appendChild(pendingRow);
            const historyRow = document.createElement("tr");
            const historyCell = document.createElement("td");
            historyCell.colSpan = 6;
            historyCell.textContent = "Register a Customer profile to view Civic Score history.";
            historyRow.appendChild(historyCell);
            customerCivicHistoryBody.appendChild(historyRow);
            civicScoreMessage.textContent = "Register to start with 100 Civic Score points.";
            civicScoreMessage.classList.remove("error");
            return;
        }

        try {
            const transactions = readTransactions();
            const disposals = readDisposals();
            const allocations = buildDisposalAllocations(transactions, disposals);
            const customerTransactions = transactions
                .filter(transaction => transaction.customerId === activeCustomer.customerId);
            const customerDisposals = disposals
                .filter(disposal => disposal.customerId === activeCustomer.customerId);
            const customerPenalties = readCivicPenalties()
                .filter(penalty => penalty.customerId === activeCustomer.customerId);
            const activePenalties = customerPenalties.filter(
                penalty => penalty.status === "active"
            );
            const pointsDeducted = activePenalties.reduce(
                (total, penalty) => total + penalty.pointsDeducted,
                0
            );
            if (!Number.isSafeInteger(pointsDeducted)) {
                throw new Error("Civic Score deduction total exceeds the supported range.");
            }
            const score = Math.max(0, 100 - pointsDeducted);
            const todayKey = getTodayLocalDateKey();
            const summaries = customerTransactions.map(transaction =>
                getTransactionDisposalSummary(
                    transaction,
                    allocations.recordsByTransaction.get(transaction.transactionId) || [],
                    todayKey
                )
            );
            civicScoreValue.textContent = String(score);
            dashboardCivicScore.textContent = String(score);
            civicScoreLevel.textContent = getCivicScoreLevel(score);
            totalCivicPointsDeducted.textContent = String(pointsDeducted);
            customerScoreDisposals.textContent = String(customerDisposals.length);
            civicScoreMeter.setAttribute("aria-valuenow", String(score));
            civicScoreMeter.setAttribute("aria-valuetext", `${score} out of 100`);
            civicScoreProgress.style.width = "0%";
            window.requestAnimationFrame(() => {
                civicScoreProgress.style.width = `${score}%`;
            });
            civicScoreMessage.textContent =
                "Score starts at 100 and deducts 5 points per packet not reported disposed by its expiry date. " +
                "Disposal is allowed through the expiry date; late reports do not remove a penalty. " +
                "These are missed disposal reporting penalties, not proof of littering.";
            civicScoreMessage.classList.remove("error");
            renderPendingDisposalReminders(summaries);
            customerScoreDisposals.textContent = String(customerDisposals.length);
            renderCivicPenaltyHistory(customerPenalties);
        } catch (error) {
            civicScoreValue.textContent = "—";
            dashboardCivicScore.textContent = "—";
            civicScoreLevel.textContent = "Score unavailable";
            totalCivicPointsDeducted.textContent = "—";
            civicPurchasedPackets.textContent = "—";
            civicOnTimeDisposalQuantity.textContent = "—";
            customerScoreDisposals.textContent = "—";
            pendingDisposalCount.textContent = "—";
            pendingDisposalUnits.textContent = "—";
            overdueDisposalUnits.textContent = "—";
            civicScoreProgress.style.width = "0%";
            civicScoreMeter.setAttribute("aria-valuetext", "Score unavailable");
            civicScoreMessage.textContent = `Could not load Civic Score information: ${getErrorMessage(error)}`;
            civicScoreMessage.classList.add("error");
            pendingDisposalList.replaceChildren();
            customerCivicHistoryBody.replaceChildren();
        }
    }

    function refreshCivicDeadlineState() {
        let deadlineCheckError = "";
        try {
            checkCivicDeadlines();
        } catch (error) {
            deadlineCheckError = getErrorMessage(error);
        }

        renderCivicDashboard();
        if (deadlineCheckError) {
            civicScoreMessage.textContent =
                `Could not check expiry deadlines: ${deadlineCheckError}. ` +
                "The displayed score is based on saved penalty records.";
            civicScoreMessage.classList.add("error");
        }
    }

    function startCivicDeadlineMonitor() {
        if (civicDeadlineTimer === null) {
            civicDeadlineTimer = window.setInterval(refreshCivicDeadlineState, 60000);
        }
    }

    function createDisposalId(disposals) {
        const existingIds = new Set(disposals.map(disposal => disposal.disposalId));
        let disposalId;
        do {
            disposalId = `DSP-${createRandomToken(8)}`;
        } while (existingIds.has(disposalId));
        return disposalId;
    }

    async function confirmWasteDisposal(event) {
        event.preventDefault();
        if (disposalInProgress) {
            return;
        }

        let resultMessage = "";
        let resultIsError = false;
        disposalInProgress = true;
        updateDisposalControls();
        try {
            const selectedPurchase = getSelectedWastePurchase();
            if (!activeCustomer || !verifiedWasteBatch || !selectedPurchase || !verifiedWasteDustbin) {
                throw new Error("Verify a purchased product and an active dustbin before confirming.");
            }

            const customerIdForDisposal = activeCustomer.customerId;
            const batchIdForDisposal = verifiedWasteBatch.batchId;
            const transactionIdForDisposal = selectedPurchase.transactionId;
            const dustbinIdForDisposal = verifiedWasteDustbin.dustbinId;
            const quantity = Number(disposalQuantityInput.value);
            if (!Number.isSafeInteger(quantity) || quantity <= 0) {
                throw new Error("Disposal quantity must be a positive whole number.");
            }

            const dustbin = readDustbins().find(item =>
                item.dustbinId.toLowerCase() === dustbinIdForDisposal.toLowerCase()
            );
            if (!dustbin || !dustbin.active) {
                throw new Error("The selected dustbin is no longer active. Verify an active dustbin again.");
            }

            const locationStatus = await checkDustbinProximity(dustbin);
            if (locationStatus !== "allowed") {
                resultMessage = locationStatus === "outside"
                    ? "Move Closer to Dustbin"
                    : "Unable to verify location. Please retry.";
                resultIsError = true;
            } else {
                if (!activeCustomer || activeCustomer.customerId !== customerIdForDisposal) {
                    throw new Error("The active Customer profile changed. Verify your product again.");
                }

                const latestDustbin = readDustbins().find(item =>
                    item.dustbinId.toLowerCase() === dustbinIdForDisposal.toLowerCase()
                );
                if (
                    !latestDustbin ||
                    !latestDustbin.active ||
                    latestDustbin.latitude !== dustbin.latitude ||
                    latestDustbin.longitude !== dustbin.longitude
                ) {
                    throw new Error("The selected dustbin changed. Verify it again before confirming.");
                }

                checkCivicDeadlines();
                const transactions = readTransactions();
                const disposals = readDisposals();
                const currentPurchase = getPurchasesForBatch(
                    batchIdForDisposal,
                    transactions,
                    disposals
                ).find(purchase => purchase.transactionId === transactionIdForDisposal);
                if (!currentPurchase) {
                    throw new Error("The selected purchase is no longer available for this batch.");
                }
                if (quantity > currentPurchase.remainingQuantity) {
                    throw new Error(`Only ${currentPurchase.remainingQuantity} packet(s) remain for this purchase.`);
                }

                const disposal = {
                    disposalId: createDisposalId(disposals),
                    customerId: customerIdForDisposal,
                    purchaseTransactionId: currentPurchase.transactionId,
                    productId: currentPurchase.productId,
                    productName: currentPurchase.productName,
                    batchId: currentPurchase.batchId,
                    quantity,
                    dustbinId: latestDustbin.dustbinId,
                    dustbinLocation: latestDustbin.location,
                    wasteType: latestDustbin.wasteType,
                    disposalDate: new Date().toISOString(),
                    reportType: "Self-reported"
                };
                localStorage.setItem(disposalsStorageKey, JSON.stringify([...disposals, disposal]));
                disposalQuantityInput.value = "";
                renderDisposalHistory();
                renderCivicDashboard();
                verifyWasteBatch(currentPurchase.batchId, false);
                resultMessage = `Disposal recorded as self-reported. Record ID: ${disposal.disposalId}.`;
            }
        } catch (error) {
            resultMessage = `Could not record disposal: ${getErrorMessage(error)}`;
            resultIsError = true;
        } finally {
            disposalInProgress = false;
            updateDisposalControls();
        }
        if (resultMessage) {
            setWasteMessage(disposalMessage, resultMessage, resultIsError);
        }
    }

    function showWasteScannerMessage(scanner, message, isError) {
        setWasteMessage(scanner.message, message, isError);
    }

    async function stopWasteQrScanner(scanner) {
        if (!scanner.scanner || !scanner.running) {
            return;
        }

        try {
            await scanner.scanner.stop();
            scanner.running = false;
            scanner.starting = false;
            scanner.startButton.disabled = false;
            scanner.stopButton.disabled = true;
            scanner.placeholder.hidden = false;
            scanner.scanner.clear();
            showWasteScannerMessage(scanner, "Scanner stopped and camera released.", false);
        } catch (error) {
            showWasteScannerMessage(
                scanner,
                `Could not stop the camera: ${getErrorMessage(error)}`,
                true
            );
            scanner.stopButton.disabled = false;
        }
    }

    async function startWasteQrScanner(scanner) {
        if (scanner.running || scanner.starting) {
            return;
        }

        const library = window.__Html5QrcodeLibrary__;
        const Html5Qrcode = window.Html5Qrcode || (library && library.Html5Qrcode);
        if (typeof Html5Qrcode !== "function") {
            showWasteScannerMessage(
                scanner,
                "The QR scanner library could not be loaded. Use manual ID entry instead.",
                true
            );
            return;
        }

        scanner.starting = true;
        scanner.startButton.disabled = true;
        scanner.placeholder.hidden = true;
        scanner.handled = false;
        showWasteScannerMessage(scanner, "Requesting camera access...", false);

        try {
            scanner.scanner = new Html5Qrcode(scanner.reader.id);
            await scanner.scanner.start(
                { facingMode: "environment" },
                {
                    fps: 10,
                    qrbox: (viewfinderWidth, viewfinderHeight) => {
                        const size = Math.min(250, viewfinderWidth, viewfinderHeight);
                        return { width: size, height: size };
                    }
                },
                decodedText => {
                    if (scanner.handled) {
                        return;
                    }
                    scanner.handled = true;
                    if (scanner.kind === "product") {
                        wasteBatchIdInput.value = decodedText;
                        verifyWasteBatch(decodedText);
                    } else {
                        wasteDustbinIdInput.value = decodedText;
                        verifyWasteDustbin(decodedText);
                    }
                    window.setTimeout(() => {
                        stopWasteQrScanner(scanner);
                    }, 0);
                }
            );

            scanner.running = true;
            scanner.starting = false;
            scanner.stopButton.disabled = false;
            showWasteScannerMessage(
                scanner,
                "Camera is active. Point it at the matching QR code.",
                false
            );
        } catch (error) {
            scanner.running = false;
            scanner.starting = false;
            scanner.startButton.disabled = false;
            scanner.stopButton.disabled = true;
            scanner.placeholder.hidden = false;
            showWasteScannerMessage(
                scanner,
                `Unable to start the camera: ${getErrorMessage(error)} Use manual ID entry instead.`,
                true
            );
        }
    }

    function renderCurrentWasteHistory(storageKey) {
        renderDisposalHistory();
        renderNearbyDustbins();
        if (verifiedWasteBatch) {
            verifyWasteBatch(verifiedWasteBatch.batchId, false);
        }
        if (verifiedWasteDustbin) {
            verifyWasteDustbin(verifiedWasteDustbin.dustbinId, storageKey === dustbinsStorageKey);
        }
        updateDisposalControls();
    }

    function showPurchaseError(message) {
        customerPurchaseHistoryBody.replaceChildren();
        const row = document.createElement("tr");
        const cell = document.createElement("td");
        cell.colSpan = 9;
        cell.textContent = message;
        row.appendChild(cell);
        customerPurchaseHistoryBody.appendChild(row);
        customerPurchaseMessage.textContent = message;
        customerPurchaseMessage.classList.add("error");
        totalCustomerPurchases.textContent = "—";
        monthlyCustomerPurchases.textContent = "—";
        monthlyPurchasePatternItems.replaceChildren();
        const patternError = document.createElement("p");
        patternError.textContent = "Monthly category statistics are unavailable.";
        monthlyPurchasePatternItems.appendChild(patternError);
        renderPurchasedProductOptions([]);
        setFoodAwarenessMessage("Could not load purchased products because purchase history is unavailable.", true);
        foodAwarenessDetails.hidden = true;
    }

    function renderMonthlyPattern(transactions) {
        const currentDate = new Date();
        const currentMonthTransactions = transactions.filter(transaction => {
            const date = new Date(transaction.purchaseDate);
            return date.getFullYear() === currentDate.getFullYear() &&
                date.getMonth() === currentDate.getMonth();
        });
        monthlyPurchasePatternItems.replaceChildren();
        monthlyTopProducts.replaceChildren();
        if (currentMonthTransactions.length === 0) {
            const emptyMessage = document.createElement("p");
            emptyMessage.textContent = "No purchases this month.";
            monthlyPurchasePatternItems.appendChild(emptyMessage);
            const emptyProductsMessage = document.createElement("p");
            emptyProductsMessage.textContent = "No purchases this month.";
            monthlyTopProducts.appendChild(emptyProductsMessage);
            return;
        }

        let products;
        try {
            products = readProducts();
        } catch (error) {
            const errorMessage = document.createElement("p");
            errorMessage.textContent = `Could not load product categories: ${getErrorMessage(error)}`;
            monthlyPurchasePatternItems.appendChild(errorMessage);
            monthlyTopProducts.appendChild(errorMessage.cloneNode(true));
            return;
        }

        const productsById = new Map(products.map(product => [product.productId, product]));
        const quantitiesByCategory = new Map();
        const quantitiesByProduct = new Map();
        currentMonthTransactions.forEach(transaction => {
            const product = productsById.get(transaction.productId);
            const category = product && typeof product.category === "string" && product.category.trim()
                ? product.category.trim()
                : "Uncategorized";
            const categoryTotals = quantitiesByCategory.get(category) || { quantity: 0, purchaseCount: 0 };
            categoryTotals.quantity += transaction.quantity;
            categoryTotals.purchaseCount += 1;
            quantitiesByCategory.set(category, categoryTotals);

            const productTotals = quantitiesByProduct.get(transaction.productId) || {
                name: product ? product.productName : transaction.productName,
                quantity: 0,
                purchaseCount: 0
            };
            productTotals.quantity += transaction.quantity;
            productTotals.purchaseCount += 1;
            quantitiesByProduct.set(transaction.productId, productTotals);
        });

        const largestQuantity = Math.max(...Array.from(quantitiesByCategory.values(), item => item.quantity));
        Array.from(quantitiesByCategory.entries())
            .sort((first, second) => first[0].localeCompare(second[0]))
            .forEach(([category, totals]) => {
                const item = document.createElement("div");
                item.className = "pattern-item";

                const info = document.createElement("div");
                info.className = "pattern-info";
                const name = document.createElement("span");
                name.textContent = category;
                const total = document.createElement("strong");
                total.textContent = `${totals.quantity} units · ${totals.purchaseCount} purchase(s)`;
                info.append(name, total);

                const progress = document.createElement("div");
                progress.className = "progress";
                const fill = document.createElement("div");
                fill.className = "progress-fill";
                fill.style.width = `${Math.max(8, totals.quantity / largestQuantity * 100)}%`;
                progress.appendChild(fill);

                item.append(info, progress);
                monthlyPurchasePatternItems.appendChild(item);
            });

        const mostPurchasedProducts = Array.from(quantitiesByProduct.values())
            .sort((first, second) =>
                second.quantity - first.quantity ||
                first.name.localeCompare(second.name)
            )
            .slice(0, 5);
        const largestProductQuantity = mostPurchasedProducts[0].quantity;
        mostPurchasedProducts.forEach(product => {
            const item = document.createElement("div");
            item.className = "pattern-item";

            const info = document.createElement("div");
            info.className = "pattern-info";
            const name = document.createElement("span");
            name.textContent = product.name;
            const quantity = document.createElement("strong");
            quantity.textContent = `${product.quantity} units · ${product.purchaseCount} purchase(s)`;
            info.append(name, quantity);

            const progress = document.createElement("div");
            progress.className = "progress";
            const fill = document.createElement("div");
            fill.className = "progress-fill";
            fill.style.width = `${Math.max(8, product.quantity / largestProductQuantity * 100)}%`;
            progress.appendChild(fill);

            item.append(info, progress);
            monthlyTopProducts.appendChild(item);
        });
    }

    function getCustomerTransactions() {
        return readTransactions().filter(transaction => transaction.customerId === activeCustomer.customerId);
    }

    function getExpiryStatus(expiryDate) {
        const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(expiryDate);
        if (!match) {
            return { label: "Unavailable", className: "" };
        }

        const year = Number(match[1]);
        const month = Number(match[2]) - 1;
        const day = Number(match[3]);
        const expiry = new Date(year, month, day);
        if (
            expiry.getFullYear() !== year ||
            expiry.getMonth() !== month ||
            expiry.getDate() !== day
        ) {
            return { label: "Unavailable", className: "" };
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const daysRemaining = Math.round((expiry.getTime() - today.getTime()) / 86400000);
        if (daysRemaining < 0) {
            return { label: "Expired", className: "expired" };
        }
        if (daysRemaining <= 7) {
            return { label: "Near Expiry", className: "near" };
        }
        return { label: "Valid", className: "valid" };
    }

    function formatPurchaseMonth(value) {
        const date = new Date(value);
        return Number.isNaN(date.getTime())
            ? ""
            : `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    }

    function setFoodAwarenessMessage(message, isError) {
        foodAwarenessMessage.textContent = message;
        foodAwarenessMessage.classList.toggle("error", isError);
    }

    function setConsumptionMessage(message, isError) {
        consumptionMessage.textContent = message;
        consumptionMessage.classList.toggle("error", isError);
    }

    function clearConsumptionEstimate() {
        foodIntakeEstimate.replaceChildren();
        foodIntakeEstimate.hidden = true;
        consumptionServings.value = "";
        confirmConsumption.checked = false;
        setConsumptionMessage(
            "Purchases are not treated as consumed. Confirm the quantity to estimate intake.",
            false
        );
    }

    function renderPurchasedProductOptions(transactions) {
        const previouslySelectedProductId = purchasedProductSelect.value;
        const purchasedProducts = new Map();
        let products;
        try {
            products = readProducts();
            productCatalogError = "";
        } catch (error) {
            productCatalogError = getErrorMessage(error);
            purchasedProductSelect.replaceChildren();
            const errorOption = document.createElement("option");
            errorOption.value = "";
            errorOption.textContent = "Product information is unavailable";
            purchasedProductSelect.appendChild(errorOption);
            purchasedProductSelect.disabled = true;
            setFoodAwarenessMessage(`Could not load purchased products: ${productCatalogError}`, true);
            return;
        }

        const foodProductIds = new Set(products
            .filter(product =>
                typeof product.category === "string" &&
                ["food", "beverages"].includes(product.category.trim().toLowerCase())
            )
            .map(product => product.productId));
        transactions.forEach(transaction => {
            if (
                foodProductIds.has(transaction.productId) &&
                !purchasedProducts.has(transaction.productId)
            ) {
                purchasedProducts.set(transaction.productId, transaction.productName);
            }
        });

        purchasedProductSelect.replaceChildren();
        const placeholder = document.createElement("option");
        placeholder.value = "";
        placeholder.textContent = purchasedProducts.size > 0
            ? "Select a purchased food or beverage"
            : "No purchased food products available";
        purchasedProductSelect.appendChild(placeholder);

        Array.from(purchasedProducts.entries())
            .sort((first, second) => first[1].localeCompare(second[1]))
            .forEach(([productId, productName]) => {
                const option = document.createElement("option");
                option.value = productId;
                option.textContent = `${productName} (${productId})`;
                purchasedProductSelect.appendChild(option);
            });
        purchasedProductSelect.disabled = purchasedProducts.size === 0;

        if (purchasedProducts.has(previouslySelectedProductId)) {
            purchasedProductSelect.value = previouslySelectedProductId;
        }
    }

    function getManufacturerValue(nutritionInfo, field) {
        if (!nutritionInfo || typeof nutritionInfo !== "object" || Array.isArray(nutritionInfo)) {
            return unavailableManufacturerInfo;
        }

        const value = nutritionInfo[field];
        if (typeof value === "string" && value.trim()) {
            return value.trim();
        }
        if (typeof value === "number" && Number.isFinite(value) && value >= 0) {
            return String(value);
        }
        return unavailableManufacturerInfo;
    }

    function renderAdditiveExplanations(value) {
        foodAdditiveExplanations.replaceChildren();
        const codes = new Set();
        const pattern = /\b(?:INS\s*)?(\d{3,4}[A-Za-z]?)\b/gi;
        let match = pattern.exec(value);
        while (match) {
            codes.add(match[1].toUpperCase());
            match = pattern.exec(value);
        }

        if (codes.size === 0) {
            return;
        }

        codes.forEach(code => {
            const item = document.createElement("li");
            const explanation = additiveExplanations[code];
            item.textContent = explanation
                ? `INS ${code}: ${explanation}`
                : `INS ${code}: No simple explanation is available here.`;
            foodAdditiveExplanations.appendChild(item);
        });
    }

    function renderFoodAwareness(transactions) {
        const selectedProductId = purchasedProductSelect.value;
        if (!selectedProductId) {
            foodAwarenessDetails.hidden = true;
            clearConsumptionEstimate();
            if (productCatalogError) {
                setFoodAwarenessMessage(`Could not load purchased products: ${productCatalogError}`, true);
                return;
            }
            setFoodAwarenessMessage(
                purchasedProductSelect.options.length > 1
                    ? "Select a purchased food or beverage to view its manufacturer-provided information."
                    : "No purchased food products are available to display.",
                false
            );
            return;
        }

        const matchingTransaction = transactions.find(transaction => transaction.productId === selectedProductId);
        if (!matchingTransaction) {
            foodAwarenessDetails.hidden = true;
            clearConsumptionEstimate();
            setFoodAwarenessMessage("Select a product from your purchase history.", true);
            return;
        }

        let products;
        try {
            products = readProducts();
        } catch (error) {
            foodAwarenessDetails.hidden = true;
            clearConsumptionEstimate();
            setFoodAwarenessMessage(`Could not load product information: ${getErrorMessage(error)}`, true);
            return;
        }

        const product = products.find(item => item.productId === selectedProductId);
        const nutritionInfo = product ? product.nutritionInfo : null;
        foodAwarenessProductName.textContent = product ? product.productName : matchingTransaction.productName;
        foodAwarenessProductId.textContent = selectedProductId;
        foodAwarenessBrand.textContent = product && typeof product.brandName === "string" && product.brandName.trim()
            ? product.brandName.trim()
            : unavailableManufacturerInfo;

        Object.entries(foodAwarenessFieldIds).forEach(([field, elementId]) => {
            document.getElementById(elementId).textContent = getManufacturerValue(nutritionInfo, field);
        });
        renderAdditiveExplanations(getManufacturerValue(nutritionInfo, "additives"));

        foodAwarenessDetails.hidden = false;
        const hasManufacturerInfo = Object.keys(foodAwarenessFieldIds).some(field =>
            getManufacturerValue(nutritionInfo, field) !== unavailableManufacturerInfo
        );
        setFoodAwarenessMessage(
            hasManufacturerInfo
                ? "Displaying information saved by the Producer for this product."
                : unavailableManufacturerInfo,
            false
        );
    }

    function estimateConfirmedIntake(event) {
        event.preventDefault();
        foodIntakeEstimate.replaceChildren();
        foodIntakeEstimate.hidden = true;

        if (!purchasedProductSelect.value) {
            setConsumptionMessage("Select a purchased product first.", true);
            return;
        }
        if (!confirmConsumption.checked) {
            setConsumptionMessage("Confirm that you consumed the entered quantity before estimating.", true);
            return;
        }

        const servings = Number(consumptionServings.value);
        if (!Number.isFinite(servings) || servings <= 0) {
            setConsumptionMessage("Enter a positive number of servings consumed.", true);
            return;
        }

        let product;
        try {
            product = readProducts().find(item => item.productId === purchasedProductSelect.value);
        } catch (error) {
            setConsumptionMessage(`Could not load manufacturer nutrition information: ${getErrorMessage(error)}`, true);
            return;
        }

        const nutritionInfo = product && product.nutritionInfo;
        const servingSize = getManufacturerValue(nutritionInfo, "servingSize");
        const hasCompleteNutrition = servingSize !== unavailableManufacturerInfo &&
            intakeNutritionFields.every(([field]) => {
                const value = getManufacturerValue(nutritionInfo, field);
                return value !== unavailableManufacturerInfo &&
                    Number.isFinite(Number(value)) &&
                    Number(value) >= 0;
            });
        if (!hasCompleteNutrition) {
            setConsumptionMessage(
                "There is not enough manufacturer-provided serving and nutrition data to estimate intake.",
                true
            );
            return;
        }

        const estimatedValues = intakeNutritionFields.map(([field, label, unit]) => ({
            label,
            unit,
            amount: Math.round(Number(nutritionInfo[field]) * servings * 100) / 100
        }));
        if (estimatedValues.some(item => !Number.isFinite(item.amount))) {
            setConsumptionMessage("The confirmed quantity is too large to calculate an intake estimate.", true);
            return;
        }

        estimatedValues.forEach(({ label, unit, amount }) => {
            const term = document.createElement("dt");
            term.textContent = label;
            const description = document.createElement("dd");
            description.textContent = `${amount} ${unit}`;
            foodIntakeEstimate.append(term, description);
        });
        foodIntakeEstimate.hidden = false;
        setConsumptionMessage(
            `Estimated from ${servings} confirmed serving(s) of ${servingSize}; this is an estimate based on manufacturer data.`,
            false
        );
    }

    function renderPurchaseHistory() {
        if (!activeCustomer) {
            customerPurchaseCustomerId.textContent = "Not registered";
            customerPurchaseHistoryBody.replaceChildren();
            const row = document.createElement("tr");
            const cell = document.createElement("td");
            cell.colSpan = 9;
            cell.textContent = "Register a Customer profile to view purchase history.";
            row.appendChild(cell);
            customerPurchaseHistoryBody.appendChild(row);
            customerPurchaseMessage.textContent = "Register a Customer profile to view purchase history.";
            customerPurchaseMessage.classList.remove("error");
            totalCustomerPurchases.textContent = "0";
            monthlyCustomerPurchases.textContent = "0";
            renderMonthlyPattern([]);
            renderPurchasedProductOptions([]);
            renderFoodAwareness([]);
            return;
        }

        customerPurchaseCustomerId.textContent = activeCustomer.customerId;
        let transactions;
        let batches;
        try {
            transactions = getCustomerTransactions()
                .sort((first, second) => second.purchaseDate.localeCompare(first.purchaseDate));
            batches = readBatches();
        } catch (error) {
            showPurchaseError(`Could not load purchase history: ${getErrorMessage(error)}`);
            return;
        }

        const batchesById = new Map(batches.map(batch => [batch.batchId, batch]));
        customerPurchaseHistoryBody.replaceChildren();
        customerPurchaseMessage.classList.remove("error");
        if (transactions.length === 0) {
            const row = document.createElement("tr");
            const cell = document.createElement("td");
            cell.colSpan = 9;
            cell.textContent = "No purchases yet.";
            row.appendChild(cell);
            customerPurchaseHistoryBody.appendChild(row);
            customerPurchaseMessage.textContent = "No purchases yet.";
        } else {
            const searchTerm = purchaseSearch.value.trim().toLocaleLowerCase();
            const selectedMonth = purchaseMonthFilter.value;
            const visibleTransactions = transactions.filter(transaction =>
                transaction.productName.toLocaleLowerCase().includes(searchTerm) &&
                (!selectedMonth || formatPurchaseMonth(transaction.purchaseDate) === selectedMonth)
            );

            if (visibleTransactions.length === 0) {
                const row = document.createElement("tr");
                const cell = document.createElement("td");
                cell.colSpan = 9;
                cell.textContent = "No purchases match the selected search and month.";
                row.appendChild(cell);
                customerPurchaseHistoryBody.appendChild(row);
                customerPurchaseMessage.textContent = "No purchases match the selected search and month.";
            } else {
                visibleTransactions.forEach(transaction => {
                    const row = document.createElement("tr");
                    const batch = batchesById.get(transaction.batchId);
                    [
                        transaction.productName,
                        transaction.productId,
                        transaction.batchId,
                        String(transaction.quantity),
                        formatPurchaseDate(transaction.purchaseDate),
                        batch ? formatExpiryDate(batch.manufacturingDate) : "Not available",
                        formatExpiryDate(transaction.expiryDate),
                        formatCurrency(transaction.totalAmount)
                    ].forEach(value => {
                        const cell = document.createElement("td");
                        cell.textContent = value;
                        row.appendChild(cell);
                    });

                    const status = getExpiryStatus(transaction.expiryDate);
                    const statusCell = document.createElement("td");
                    const badge = document.createElement("span");
                    badge.className = `purchase-status ${status.className}`.trim();
                    badge.textContent = status.label;
                    statusCell.appendChild(badge);
                    row.appendChild(statusCell);
                    customerPurchaseHistoryBody.appendChild(row);
                });
                customerPurchaseMessage.textContent = `${visibleTransactions.length} purchase(s) found.`;
            }
        }

        const totalQuantity = transactions.reduce((sum, transaction) => sum + transaction.quantity, 0);
        const now = new Date();
        const monthlyQuantity = transactions.reduce((sum, transaction) => {
            const date = new Date(transaction.purchaseDate);
            return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth()
                ? sum + transaction.quantity
                : sum;
        }, 0);

        totalCustomerPurchases.textContent = String(totalQuantity);
        monthlyCustomerPurchases.textContent = String(monthlyQuantity);
        renderMonthlyPattern(transactions);
        renderPurchasedProductOptions(transactions);
        renderFoodAwareness(transactions);
    }

    function renderQrCode() {
        if (typeof QRCode === "undefined") {
            customerQrMessage.textContent = "The QR code library could not be loaded.";
            customerQrMessage.classList.add("error");
            return;
        }

        try {
            customerQrCode.replaceChildren();
            new QRCode(customerQrCode, {
                text: `ECOTRACK:CUSTOMER:${activeCustomer.qrIdentifier}`,
                width: 140,
                height: 140,
                colorDark: "#14532d",
                colorLight: "#ffffff",
                correctLevel: QRCode.CorrectLevel.M
            });
            customerQrMessage.textContent = "This personal QR identifier is linked to your Customer profile. Show it to the seller during purchase.";
            customerQrMessage.classList.remove("error");
            downloadCustomerQrButton.disabled = false;
        } catch (error) {
            customerQrMessage.textContent = `Could not generate the Customer QR code: ${getErrorMessage(error)}`;
            customerQrMessage.classList.add("error");
            downloadCustomerQrButton.disabled = true;
        }
    }

    function downloadQrCode() {
        let dataUrl;
        try {
            const canvas = customerQrCode.querySelector("canvas");
            const image = customerQrCode.querySelector("img");
            dataUrl = canvas
                ? canvas.toDataURL("image/png")
                : image && image.src.indexOf("data:image/png") === 0
                    ? image.src
                    : null;
        } catch (error) {
            customerQrMessage.textContent = `Could not prepare the Customer QR download: ${getErrorMessage(error)}`;
            customerQrMessage.classList.add("error");
            return;
        }

        if (!dataUrl) {
            customerQrMessage.textContent = "The Customer QR image is not available to download.";
            customerQrMessage.classList.add("error");
            return;
        }

        const link = document.createElement("a");
        link.href = dataUrl;
        link.download = `${activeCustomer.customerId}-QR.png`;
        try {
            document.body.appendChild(link);
            link.click();
            customerQrMessage.textContent = "QR Code download started.";
            customerQrMessage.classList.remove("error");
        } catch (error) {
            customerQrMessage.textContent = `Could not download the Customer QR code: ${getErrorMessage(error)}`;
            customerQrMessage.classList.add("error");
        } finally {
            link.remove();
        }
    }

    function displayCustomerProfile(profile) {
        if (!activeCustomer || activeCustomer.customerId !== profile.customerId) {
            verifiedWasteBatch = null;
            verifiedWasteDustbin = null;
            wastePurchaseTransactionSelect.replaceChildren(new Option("Verify a Product QR first", ""));
            wastePurchaseTransactionSelect.disabled = true;
            wasteProductResult.hidden = true;
            wasteDustbinResult.hidden = true;
        }
        activeCustomer = profile;
        customerProfileFormPanel.hidden = true;
        customerProfileDisplay.hidden = false;
        customerHeaderName.textContent = profile.name;
        customerName.textContent = profile.name;
        customerId.textContent = profile.customerId;
        customerEmail.textContent = profile.email;
        customerMemberSince.textContent = formatPurchaseDate(profile.memberSince);
        renderQrCode();
        renderPurchaseHistory();
        renderDisposalHistory();
        updateDisposalControls();
        refreshCivicDeadlineState();
    }

    downloadCustomerQrButton.addEventListener("click", downloadQrCode);
    purchaseSearch.addEventListener("input", renderPurchaseHistory);
    purchaseMonthFilter.addEventListener("change", renderPurchaseHistory);
    customerProfileForm.addEventListener("submit", saveCustomerProfile);
    consumptionForm.addEventListener("submit", estimateConfirmedIntake);
    verifyWasteBatchButton.addEventListener("click", () => verifyWasteBatch(wasteBatchIdInput.value));
    wastePurchaseTransactionSelect.addEventListener("change", () => {
        if (verifiedWasteBatch) {
            verifiedWasteBatch.selectedTransactionId = wastePurchaseTransactionSelect.value;
            updateSelectedWastePurchase();
        }
    });
    verifyWasteDustbinButton.addEventListener("click", () => verifyWasteDustbin(wasteDustbinIdInput.value));
    findMyLocationButton.addEventListener("click", findCustomerLocation);
    nearbyWasteTypeSelect.addEventListener("change", renderNearbyDustbins);
    wasteBatchIdInput.addEventListener("keydown", event => {
        if (event.key === "Enter") {
            event.preventDefault();
            verifyWasteBatch(wasteBatchIdInput.value);
        }
    });
    wasteDustbinIdInput.addEventListener("keydown", event => {
        if (event.key === "Enter") {
            event.preventDefault();
            verifyWasteDustbin(wasteDustbinIdInput.value);
        }
    });
    wasteProductScanner.startButton.addEventListener(
        "click",
        () => startWasteQrScanner(wasteProductScanner)
    );
    wasteProductScanner.stopButton.addEventListener(
        "click",
        () => stopWasteQrScanner(wasteProductScanner)
    );
    wasteDustbinScanner.startButton.addEventListener(
        "click",
        () => startWasteQrScanner(wasteDustbinScanner)
    );
    wasteDustbinScanner.stopButton.addEventListener(
        "click",
        () => stopWasteQrScanner(wasteDustbinScanner)
    );
    disposalQuantityInput.addEventListener("input", updateDisposalControls);
    disposalForm.addEventListener("submit", confirmWasteDisposal);
    editCustomerProfileButton.addEventListener("click", () => showCustomerProfileForm(true));
    cancelCustomerProfileEditButton.addEventListener("click", () => {
        customerProfileFormPanel.hidden = true;
        customerProfileForm.reset();
        setProfileMessage("", "");
    });
    purchasedProductSelect.addEventListener("change", () => {
        clearConsumptionEstimate();
        try {
            renderFoodAwareness(getCustomerTransactions());
        } catch (error) {
            foodAwarenessDetails.hidden = true;
            setFoodAwarenessMessage(`Could not load purchase history: ${getErrorMessage(error)}`, true);
        }
    });

    window.addEventListener("storage", event => {
        if (
            (event.key === transactionsStorageKey || event.key === productsStorageKey) &&
            activeCustomer
        ) {
            if (event.key === productsStorageKey) {
                clearConsumptionEstimate();
            }
            renderPurchaseHistory();
        }
        if (event.key === batchesStorageKey && activeCustomer) {
            renderPurchaseHistory();
        }
        if (event.key === customerProfileStorageKey) {
            try {
                const profile = readCustomerProfile();
                if (profile) {
                    displayCustomerProfile(profile);
                } else {
                    showUnregisteredCustomer();
                }
            } catch (error) {
                customerQrMessage.textContent = `Could not load your Customer profile: ${getErrorMessage(error)}`;
                customerQrMessage.classList.add("error");
                downloadCustomerQrButton.disabled = true;
                setProfileMessage("Could not load your Customer profile. Check the saved browser data.", "error");
            }
        }
        if (
            event.key === transactionsStorageKey ||
            event.key === disposalsStorageKey ||
            event.key === dustbinsStorageKey
        ) {
            renderCurrentWasteHistory(event.key);
        }
        if (
            event.key === transactionsStorageKey ||
            event.key === disposalsStorageKey ||
            event.key === penaltiesStorageKey
        ) {
            refreshCivicDeadlineState();
        }
    });

    window.addEventListener("pagehide", () => {
        if (civicDeadlineTimer !== null) {
            window.clearInterval(civicDeadlineTimer);
            civicDeadlineTimer = null;
        }
        stopWasteQrScanner(wasteProductScanner);
        stopWasteQrScanner(wasteDustbinScanner);
    });
    window.addEventListener("focus", refreshCivicDeadlineState);
    window.addEventListener("pageshow", () => {
        refreshCivicDeadlineState();
        startCivicDeadlineMonitor();
    });
    document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") {
            refreshCivicDeadlineState();
        }
    });

    initializeNearbyDustbinsMap();

    try {
        const profile = readCustomerProfile();
        if (profile) {
            displayCustomerProfile(profile);
        } else {
            showUnregisteredCustomer();
        }
    } catch (error) {
        customerId.textContent = "Unavailable";
        customerQrMessage.textContent = `Could not load your Customer profile: ${getErrorMessage(error)}`;
        customerQrMessage.classList.add("error");
        downloadCustomerQrButton.disabled = true;
        customerProfileDisplay.hidden = true;
        showCustomerProfileForm(false);
        setProfileMessage("Could not load your saved Customer profile. Check the browser data before registering again.", "error");
        showPurchaseError("Customer profile data is unavailable.");
    }

    refreshCivicDeadlineState();
    startCivicDeadlineMonitor();
})();
