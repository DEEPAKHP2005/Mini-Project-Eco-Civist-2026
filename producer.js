"use strict";

(() => {
    if (!window.EcoTrackAuth || !window.EcoTrackAuth.requireRole("Producer")) {
        return;
    }

    const productsStorageKey = "ecotrackProducts";
    const batchesStorageKey = "ecotrackBatches";
    const deliveriesStorageKey = "ecotrackDeliveries";
    const sellerProfilesStorageKey = "ecotrackSellerProfiles";
    const sellerProfileStorageKey = "ecotrackSellerProfile";
    const accountsStorageKey = "ecotrackAuthAccounts";
    const productForm = document.getElementById("productForm");
    const priceForm = document.getElementById("priceForm");
    const priceProductSelect = document.getElementById("priceProductSelect");
    const productPriceValue = document.getElementById("productPriceValue");
    const batchForm = document.getElementById("batchForm");
    const qrForm = document.getElementById("qrForm");
    const productsTableBody = document.getElementById("productsTableBody");
    const batchesTableBody = document.getElementById("batchesTableBody");
    const deliveryForm = document.getElementById("deliveryForm");
    const deliverySellerId = document.getElementById("deliverySellerId");
    const deliveryShopName = document.getElementById("deliveryShopName");
    const deliverySellerMatch = document.getElementById("deliverySellerMatch");
    const deliveryProductSelect = document.getElementById("deliveryProduct");
    const deliveryBatchSelect = document.getElementById("deliveryBatch");
    const deliveryQuantity = document.getElementById("deliveryQuantity");
    const deliveryMessage = document.getElementById("deliveryMessage");
    const deliveryDate = document.getElementById("deliveryDate");
    const deliveryHistoryBody = document.getElementById("deliveryHistoryBody");
    const recordDeliveryButton = document.getElementById("recordDeliveryButton");
    const connectedSellers = document.getElementById("connectedSellers");
    const totalProducts = document.getElementById("totalProducts");
    const totalBatches = document.getElementById("totalBatches");
    const totalQrCodes = document.getElementById("totalQrCodes");
    const productMessage = document.getElementById("productMessage");
    const priceMessage = document.getElementById("priceMessage");
    const batchMessage = document.getElementById("batchMessage");
    const qrMessage = document.getElementById("qrMessage");
    const batchProductSelect = document.getElementById("batchProduct");
    const qrBatchSelect = document.getElementById("qrBatchSelect");
    const generateQrButton = document.getElementById("generateQrButton");
    const qrEmptyMessage = document.getElementById("qrEmptyMessage");
    const qrResult = document.getElementById("qrResult");
    const qrCodeDisplay = document.getElementById("qrCode");
    const qrDetails = document.getElementById("qrDetails");
    const downloadQrButton = document.getElementById("downloadQrButton");
    let displayedQrBatchId = null;
    const nutritionForm = document.getElementById("nutritionForm");
    const nutritionProductSelect = document.getElementById("nutritionProduct");
    const nutritionMessage = document.getElementById("nutritionMessage");
    const nutritionPreview = document.getElementById("nutritionPreview");
    const nutritionPreviewProduct = document.getElementById("nutritionPreviewProduct");
    const nutritionPreviewEmpty = document.getElementById("nutritionPreviewEmpty");
    const nutritionPreviewDetails = document.getElementById("nutritionPreviewDetails");
    const saveNutritionButton = document.getElementById("saveNutritionButton");
    const nutritionFieldIds = {
        ingredients: "nutritionIngredients",
        additives: "nutritionAdditives",
        servingSize: "nutritionServingSize",
        calories: "nutritionCalories",
        protein: "nutritionProtein",
        carbohydrates: "nutritionCarbohydrates",
        totalFat: "nutritionTotalFat",
        saturatedFat: "nutritionSaturatedFat",
        addedSugar: "nutritionAddedSugar",
        sodium: "nutritionSodium",
        allergens: "nutritionAllergens"
    };
    const numericNutritionFields = [
        "calories",
        "protein",
        "carbohydrates",
        "totalFat",
        "saturatedFat",
        "addedSugar",
        "sodium"
    ];
    const nutritionLabels = {
        ingredients: "Ingredients",
        additives: "Food Additives / INS Numbers",
        servingSize: "Serving Size",
        calories: "Calories (kcal)",
        protein: "Protein (g)",
        carbohydrates: "Carbohydrates (g)",
        totalFat: "Total Fat (g)",
        saturatedFat: "Saturated Fat (g)",
        addedSugar: "Added Sugar (g)",
        sodium: "Sodium (mg)",
        allergens: "Allergens"
    };
    const producerProfileStorageKey = "ecotrackProducerProfile";
    const producerProfileForm = document.getElementById("producerProfileForm");
    const producerHeaderName = document.getElementById("producerHeaderName");
    const profileMessage = document.getElementById("profileMessage");
    const editProfileButton = document.getElementById("editProfileButton");
    const saveProfileButton = document.getElementById("saveProfileButton");
    const profileFieldIds = {
        companyName: "profileCompanyName",
        ownerName: "profileOwnerName",
        producerId: "profileProducerId",
        email: "profileEmail",
        phone: "profilePhone",
        address: "profileAddress",
        city: "profileCity",
        state: "profileState",
        registrationNumber: "profileRegistrationNumber",
        fssaiNumber: "profileFssaiNumber"
    };
    const editableProfileFields = [
        "companyName",
        "ownerName",
        "email",
        "phone",
        "address",
        "city",
        "state",
        "registrationNumber",
        "fssaiNumber"
    ];
    let deliverySubmissionInProgress = false;

    function showMessage(element, text, isError) {
        element.textContent = text;
        element.classList.toggle("error", isError);
        element.classList.toggle("success", !isError);
    }

    function readProducerProfile() {
        const savedProfile = localStorage.getItem(producerProfileStorageKey);
        if (savedProfile === null) {
            throw new Error("No Producer profile is registered for this account.");
        }

        const profile = JSON.parse(savedProfile);
        if (
            !profile ||
            typeof profile !== "object" ||
            Object.keys(profileFieldIds).some(field => typeof profile[field] !== "string")
        ) {
            throw new Error("Saved Producer profile is invalid.");
        }

        return profile;
    }

    function setProfileEditMode(isEditing) {
        editableProfileFields.forEach(field => {
            document.getElementById(profileFieldIds[field]).disabled = !isEditing;
        });
        editProfileButton.disabled = isEditing;
        saveProfileButton.disabled = !isEditing;
    }

    function displayProducerProfile(profile) {
        Object.keys(profileFieldIds).forEach(field => {
            document.getElementById(profileFieldIds[field]).value = profile[field];
        });
        producerHeaderName.textContent = profile.companyName || "Producer";
        setProfileEditMode(!profile.companyName.trim());
    }

    function clearProfileMessage() {
        profileMessage.textContent = "";
        profileMessage.classList.remove("error", "success");
    }

    function saveProducerProfile(event) {
        event.preventDefault();

        const profile = {};
        Object.keys(profileFieldIds).forEach(field => {
            profile[field] = document.getElementById(profileFieldIds[field]).value.trim();
        });

        const requiredFields = ["companyName", "ownerName", "email", "phone", "address", "city", "state"];
        const missingField = requiredFields.find(field => !profile[field]);
        if (missingField) {
            showMessage(profileMessage, "Complete all required profile fields before saving.", true);
            document.getElementById(profileFieldIds[missingField]).focus();
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)) {
            showMessage(profileMessage, "Enter a valid email address.", true);
            document.getElementById(profileFieldIds.email).focus();
            return;
        }

        const phoneDigits = profile.phone.replace(/\D/g, "");
        if (!/^\+?[0-9\s().-]+$/.test(profile.phone) || phoneDigits.length < 7 || phoneDigits.length > 15) {
            showMessage(profileMessage, "Enter a valid phone number using 7 to 15 digits.", true);
            document.getElementById(profileFieldIds.phone).focus();
            return;
        }

        try {
            const savedProfile = readProducerProfile();
            profile.producerId = savedProfile.producerId;
            window.EcoTrackAuth.updateAccountEmail("Producer", profile.producerId, profile.email);
            window.EcoTrackAuth.updateRoleProfile("Producer", profile);
            localStorage.setItem(producerProfileStorageKey, JSON.stringify(profile));
            displayProducerProfile(profile);
            showMessage(profileMessage, "Producer profile updated successfully.", false);
        } catch (error) {
            showMessage(profileMessage, `Could not save the Producer profile: ${getErrorMessage(error)}`, true);
        }
    }

    editProfileButton.addEventListener("click", () => {
        setProfileEditMode(true);
        clearProfileMessage();
    });

    producerProfileForm.addEventListener("input", clearProfileMessage);
    producerProfileForm.addEventListener("submit", saveProducerProfile);

    function readProducts() {
        const savedProducts = localStorage.getItem(productsStorageKey);
        if (savedProducts === null) {
            return [];
        }

        const products = JSON.parse(savedProducts);
        if (!Array.isArray(products) || products.some(product =>
            !product ||
            typeof product.productId !== "string" ||
            typeof product.productName !== "string" ||
            typeof product.brandName !== "string" ||
            typeof product.category !== "string" ||
            typeof product.description !== "string" ||
            (product.pricePerUnit !== undefined &&
                (!Number.isFinite(product.pricePerUnit) || product.pricePerUnit < 0))
        )) {
            throw new Error("Saved product data is invalid.");
        }

        return products;
    }

    function parseDate(value) {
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

    function readBatches() {
        const savedBatches = localStorage.getItem(batchesStorageKey);
        if (savedBatches === null) {
            return [];
        }

        const batches = JSON.parse(savedBatches);
        if (!Array.isArray(batches) || batches.some(batch =>
            !batch ||
            typeof batch.batchId !== "string" ||
            typeof batch.productId !== "string" ||
            typeof batch.manufacturingDate !== "string" ||
            typeof batch.expiryDate !== "string" ||
            (batch.qrGenerated !== undefined && typeof batch.qrGenerated !== "boolean") ||
            !Number.isSafeInteger(batch.quantity) ||
            batch.quantity <= 0 ||
            parseDate(batch.manufacturingDate) === null ||
            parseDate(batch.expiryDate) === null ||
            parseDate(batch.expiryDate) <= parseDate(batch.manufacturingDate)
        )) {
            throw new Error("Saved batch data is invalid.");
        }

        return batches;
    }

    function readSellerProfiles() {
        const savedProfiles = localStorage.getItem(sellerProfilesStorageKey);
        const profiles = savedProfiles === null ? [] : JSON.parse(savedProfiles);
        if (!Array.isArray(profiles)) {
            throw new Error("Saved Seller profiles are invalid.");
        }

        const activeProfileJson = localStorage.getItem(sellerProfileStorageKey);
        if (activeProfileJson !== null) {
            const activeProfile = JSON.parse(activeProfileJson);
            if (
                !activeProfile ||
                typeof activeProfile.sellerId !== "string" ||
                !activeProfile.sellerId.trim()
            ) {
                throw new Error("The active Seller profile is invalid.");
            }
            const index = profiles.findIndex(profile =>
                profile && typeof profile.sellerId === "string" &&
                profile.sellerId.trim().toLowerCase() === activeProfile.sellerId.trim().toLowerCase()
            );
            if (index < 0) {
                profiles.push(activeProfile);
            } else {
                profiles[index] = activeProfile;
            }
        }

        const savedAccounts = localStorage.getItem(accountsStorageKey);
        const accounts = savedAccounts === null ? [] : JSON.parse(savedAccounts);
        if (!Array.isArray(accounts) || accounts.some(account =>
            !account ||
            typeof account.role !== "string" ||
            typeof account.profileId !== "string" ||
            !account.profileId.trim()
        )) {
            throw new Error("Saved EcoTrack account records are invalid.");
        }

        const registeredSellerIds = new Set(accounts
            .filter(account => account.role === "Seller")
            .map(account => account.profileId.toLowerCase()));
        const registeredProfiles = profiles.filter(profile =>
            profile &&
            typeof profile.sellerId === "string" &&
            registeredSellerIds.has(profile.sellerId.toLowerCase())
        );
        if (registeredProfiles.some(profile =>
            !profile.sellerId.trim() ||
            typeof profile.shopName !== "string" ||
            !profile.shopName.trim()
        )) {
            throw new Error("Saved Seller profile details are invalid.");
        }

        return registeredProfiles;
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

    function getTodayDateString() {
        const today = new Date();
        return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
    }

    function renderDeliveryProductOptions(products) {
        const selectedProductId = deliveryProductSelect.value;
        deliveryProductSelect.replaceChildren();
        const placeholder = document.createElement("option");
        placeholder.value = "";
        placeholder.textContent = "Select a product";
        deliveryProductSelect.appendChild(placeholder);

        products.forEach(product => {
            const option = document.createElement("option");
            option.value = product.productId;
            option.textContent = `${product.productName} (${product.productId})`;
            deliveryProductSelect.appendChild(option);
        });

        if (products.some(product => product.productId === selectedProductId)) {
            deliveryProductSelect.value = selectedProductId;
        }
    }

    function renderDeliveryBatchOptions(batches) {
        const selectedBatchId = deliveryBatchSelect.value;
        const productId = deliveryProductSelect.value;
        deliveryBatchSelect.replaceChildren();
        const placeholder = document.createElement("option");
        placeholder.value = "";
        placeholder.textContent = productId ? "Select a batch" : "Select a product first";
        deliveryBatchSelect.appendChild(placeholder);

        const productBatches = batches.filter(batch => batch.productId === productId);
        productBatches.forEach(batch => {
            const option = document.createElement("option");
            option.value = batch.batchId;
            option.textContent = `${batch.batchId} (expires ${batch.expiryDate})`;
            deliveryBatchSelect.appendChild(option);
        });

        deliveryBatchSelect.disabled = !productId || productBatches.length === 0;
        if (productBatches.some(batch => batch.batchId === selectedBatchId)) {
            deliveryBatchSelect.value = selectedBatchId;
        }
    }

    function updateDeliverySellerMatch(profiles) {
        const enteredId = deliverySellerId.value.trim().toLowerCase();
        const seller = profiles.find(profile =>
            profile.sellerId.trim().toLowerCase() === enteredId
        );
        deliveryShopName.value = seller ? seller.shopName : "";
        deliverySellerMatch.textContent = !enteredId
            ? ""
            : seller
                ? `Registered Seller: ${seller.sellerId}`
                : "No registered Seller matches this ID.";
    }

    function renderDeliveryHistory(deliveries, sellers, products, producerId) {
        const producerDeliveries = deliveries
            .filter(delivery => delivery.producerId.toLowerCase() === producerId.toLowerCase())
            .sort((first, second) => second.deliveryDate.localeCompare(first.deliveryDate));
        connectedSellers.textContent = String(new Set(
            producerDeliveries.map(delivery => delivery.sellerId.toLowerCase())
        ).size);
        deliveryHistoryBody.replaceChildren();

        if (producerDeliveries.length === 0) {
            const row = document.createElement("tr");
            const cell = document.createElement("td");
            cell.colSpan = 6;
            cell.textContent = "No deliveries have been recorded yet.";
            row.appendChild(cell);
            deliveryHistoryBody.appendChild(row);
            return;
        }

        producerDeliveries.forEach(delivery => {
            const seller = sellers.find(profile =>
                profile.sellerId.toLowerCase() === delivery.sellerId.toLowerCase()
            );
            const product = products.find(item => item.productId === delivery.productId);
            const row = document.createElement("tr");
            [
                delivery.deliveryDate,
                delivery.sellerId,
                seller ? seller.shopName : "Registered Seller",
                product ? `${product.productName} (${product.productId})` : delivery.productId,
                delivery.batchId,
                String(delivery.quantity)
            ].forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });
            deliveryHistoryBody.appendChild(row);
        });
    }

    function refreshDeliverySection(products, batches) {
        const producer = readProducerProfile();
        const sellers = readSellerProfiles();
        const deliveries = readDeliveries();
        deliveryDate.textContent = getTodayDateString();
        renderDeliveryProductOptions(products);
        renderDeliveryBatchOptions(batches);
        updateDeliverySellerMatch(sellers);
        renderDeliveryHistory(deliveries, sellers, products, producer.producerId);
    }

    function submitDelivery(event) {
        event.preventDefault();
        if (deliverySubmissionInProgress) {
            return;
        }

        deliverySubmissionInProgress = true;
        recordDeliveryButton.disabled = true;
        try {
            const producer = readProducerProfile();
            const sellers = readSellerProfiles();
            const sellerId = deliverySellerId.value.trim();
            const seller = sellers.find(profile =>
                profile.sellerId.trim().toLowerCase() === sellerId.toLowerCase()
            );
            if (!seller) {
                throw new Error("Enter a registered Seller ID.");
            }

            const productId = deliveryProductSelect.value;
            const batchId = deliveryBatchSelect.value;
            const quantityValue = deliveryQuantity.value;
            const quantity = Number(quantityValue);
            if (!productId || !batchId) {
                throw new Error("Select a registered product and batch.");
            }
            if (!quantityValue || !Number.isSafeInteger(quantity) || quantity <= 0) {
                throw new Error("Delivery quantity must be a positive whole number.");
            }

            const products = readProducts();
            const product = products.find(item => item.productId === productId);
            if (!product) {
                throw new Error("Select a currently registered product.");
            }

            const batches = readBatches();
            const batch = batches.find(item =>
                item.batchId === batchId && item.productId === productId
            );
            if (!batch) {
                throw new Error("Select a registered batch for the chosen product.");
            }

            const today = getTodayDateString();
            const expiryDay = parseDate(batch.expiryDate);
            const todayDay = parseDate(today);
            if (expiryDay === null || todayDay === null || expiryDay < todayDay) {
                throw new Error("Expired batches cannot be delivered.");
            }

            const deliveries = readDeliveries();
            const duplicate = deliveries.some(delivery =>
                delivery.producerId.toLowerCase() === producer.producerId.toLowerCase() &&
                delivery.sellerId.toLowerCase() === seller.sellerId.toLowerCase() &&
                delivery.productId === productId &&
                delivery.batchId === batchId &&
                delivery.quantity === quantity &&
                delivery.deliveryDate === today
            );
            if (duplicate) {
                throw new Error("An identical delivery to this Seller was already recorded today.");
            }

            deliveries.push({
                producerId: producer.producerId,
                sellerId: seller.sellerId,
                productId,
                batchId,
                quantity,
                deliveryDate: today
            });
            localStorage.setItem(deliveriesStorageKey, JSON.stringify(deliveries));
            deliveryForm.reset();
            refreshDeliverySection(products, batches);
            showMessage(deliveryMessage, "Delivery recorded successfully.", false);
        } catch (error) {
            const message = error && typeof error.message === "string"
                ? error.message
                : String(error);
            showMessage(deliveryMessage, `Could not record delivery: ${message}`, true);
        } finally {
            deliverySubmissionInProgress = false;
            recordDeliveryButton.disabled = false;
        }
    }

    function clearQrResult() {
        qrResult.hidden = true;
        qrCodeDisplay.replaceChildren();
        qrDetails.replaceChildren();
        downloadQrButton.disabled = true;
        displayedQrBatchId = null;
    }

    function renderQrBatchOptions(products, batches) {
        const selectedBatchId = qrBatchSelect.value;
        qrBatchSelect.replaceChildren();

        const placeholder = document.createElement("option");
        placeholder.value = "";
        placeholder.disabled = true;
        placeholder.textContent = batches.length > 0 ? "Select a batch" : "No batches registered";
        qrBatchSelect.appendChild(placeholder);

        batches.forEach(batch => {
            const product = products.find(item => item.productId === batch.productId);
            if (!product) {
                throw new Error("A batch refers to a product that no longer exists.");
            }

            const option = document.createElement("option");
            option.value = batch.batchId;
            option.textContent = `${batch.batchId} - ${product.productName}`;
            qrBatchSelect.appendChild(option);
        });

        if (batches.some(batch => batch.batchId === selectedBatchId)) {
            qrBatchSelect.value = selectedBatchId;
        } else {
            placeholder.selected = true;
        }

        generateQrButton.disabled = batches.length === 0;
        qrEmptyMessage.hidden = batches.length > 0;

        if (displayedQrBatchId && !batches.some(batch => batch.batchId === displayedQrBatchId)) {
            clearQrResult();
        }
    }

    function renderProductOptions(products) {
        const selectedProductId = batchProductSelect.value;
        batchProductSelect.replaceChildren();

        const placeholder = document.createElement("option");
        placeholder.value = "";
        placeholder.textContent = products.length > 0 ? "Select a product" : "Register a product first";
        batchProductSelect.appendChild(placeholder);

        products.forEach(product => {
            const option = document.createElement("option");
            option.value = product.productId;
            option.textContent = `${product.productName} (${product.productId})`;
            batchProductSelect.appendChild(option);
        });

        if (products.some(product => product.productId === selectedProductId)) {
            batchProductSelect.value = selectedProductId;
        }
    }

    function renderPriceProductOptions(products) {
        const selectedProductId = priceProductSelect.value;
        priceProductSelect.replaceChildren();

        const placeholder = document.createElement("option");
        placeholder.value = "";
        placeholder.textContent = products.length > 0 ? "Select a product" : "Register a product first";
        priceProductSelect.appendChild(placeholder);

        products.forEach(product => {
            const option = document.createElement("option");
            option.value = product.productId;
            option.textContent = `${product.productName} (${product.productId})`;
            priceProductSelect.appendChild(option);
        });

        priceProductSelect.disabled = products.length === 0;
        if (products.some(product => product.productId === selectedProductId)) {
            priceProductSelect.value = selectedProductId;
        }
    }

    function renderNutritionProductOptions(products) {
        const selectedProductId = nutritionProductSelect.value;
        nutritionProductSelect.replaceChildren();

        const placeholder = document.createElement("option");
        placeholder.value = "";
        placeholder.textContent = products.length > 0 ? "Select a registered product" : "Register a product first";
        nutritionProductSelect.appendChild(placeholder);

        products.forEach(product => {
            const option = document.createElement("option");
            option.value = product.productId;
            option.textContent = `${product.productName} (${product.productId})`;
            nutritionProductSelect.appendChild(option);
        });

        nutritionProductSelect.disabled = products.length === 0;
        if (products.some(product => product.productId === selectedProductId)) {
            nutritionProductSelect.value = selectedProductId;
        }
    }

    function clearNutritionFields() {
        Object.keys(nutritionFieldIds).forEach(field => {
            const input = document.getElementById(nutritionFieldIds[field]);
            input.value = "";
            if (numericNutritionFields.includes(field)) {
                input.setCustomValidity("");
            }
        });
    }

    function setNutritionFieldsDisabled(disabled) {
        Object.values(nutritionFieldIds).forEach(id => {
            document.getElementById(id).disabled = disabled;
        });
        saveNutritionButton.disabled = disabled;
    }

    function isValidNutritionInfo(nutritionInfo) {
        return nutritionInfo &&
            typeof nutritionInfo === "object" &&
            !Array.isArray(nutritionInfo) &&
            Object.keys(nutritionFieldIds).every(field =>
                typeof nutritionInfo[field] === "string" ||
                ((field === "protein" || field === "carbohydrates") && nutritionInfo[field] === undefined)
            ) &&
            numericNutritionFields.every(field =>
                nutritionInfo[field] === undefined ||
                nutritionInfo[field] === "" ||
                (Number.isFinite(Number(nutritionInfo[field])) && Number(nutritionInfo[field]) >= 0)
            );
    }

    function renderNutritionPreview(product, nutritionInfo) {
        nutritionPreview.hidden = false;
        nutritionPreviewProduct.textContent = `${product.productName} (Product ID: ${product.productId})`;
        nutritionPreviewDetails.replaceChildren();
        nutritionPreviewEmpty.hidden = Boolean(nutritionInfo);
        nutritionPreviewDetails.hidden = !nutritionInfo;

        if (!nutritionInfo) {
            return;
        }

        Object.keys(nutritionFieldIds).forEach(field => {
            const term = document.createElement("dt");
            term.textContent = nutritionLabels[field];
            const description = document.createElement("dd");
            description.textContent = nutritionInfo[field] === undefined || nutritionInfo[field] === ""
                ? "Not provided"
                : nutritionInfo[field];
            nutritionPreviewDetails.append(term, description);
        });
    }

    function loadNutritionForSelectedProduct(products) {
        nutritionMessage.textContent = "";
        nutritionMessage.classList.remove("error", "success");
        clearNutritionFields();

        const selectedProductId = nutritionProductSelect.value;
        if (!selectedProductId) {
            setNutritionFieldsDisabled(true);
            nutritionPreview.hidden = true;
            return;
        }

        const product = products.find(item => item.productId === selectedProductId);
        if (!product) {
            setNutritionFieldsDisabled(true);
            nutritionPreview.hidden = true;
            showMessage(nutritionMessage, "Select a currently registered product.", true);
            return;
        }

        setNutritionFieldsDisabled(false);
        const nutritionInfo = product.nutritionInfo;
        if (nutritionInfo !== undefined && !isValidNutritionInfo(nutritionInfo)) {
            nutritionPreview.hidden = true;
            showMessage(nutritionMessage, "Saved nutrition information is invalid and could not be loaded.", true);
            return;
        }

        if (nutritionInfo) {
            Object.keys(nutritionFieldIds).forEach(field => {
                document.getElementById(nutritionFieldIds[field]).value = nutritionInfo[field] || "";
            });
        }
        renderNutritionPreview(product, nutritionInfo || null);
    }

    function renderProducts(products) {
        productsTableBody.replaceChildren();
        renderProductOptions(products);
        renderPriceProductOptions(products);
        renderNutritionProductOptions(products);
        renderDeliveryProductOptions(products);
        loadNutritionForSelectedProduct(products);

        if (products.length === 0) {
            const row = document.createElement("tr");
            const cell = document.createElement("td");
            cell.colSpan = 6;
            cell.textContent = "No products registered yet.";
            row.appendChild(cell);
            productsTableBody.appendChild(row);
        } else {
            products.forEach(product => {
                const row = document.createElement("tr");
                [product.productId, product.productName, product.category].forEach(value => {
                    const cell = document.createElement("td");
                    cell.textContent = value;
                    row.appendChild(cell);
                });

                const priceCell = document.createElement("td");
                priceCell.textContent = product.pricePerUnit === undefined
                    ? "Not set"
                    : `₹ ${product.pricePerUnit.toFixed(2)}`;
                row.appendChild(priceCell);

                const statusCell = document.createElement("td");
                const status = document.createElement("span");
                status.className = "status";
                status.textContent = "Active";
                statusCell.appendChild(status);
                row.appendChild(statusCell);

                const actionCell = document.createElement("td");
                const deleteButton = document.createElement("button");
                deleteButton.type = "button";
                deleteButton.className = "delete-product";
                deleteButton.textContent = "Delete";
                deleteButton.addEventListener("click", () => deleteProduct(product.productId));
                actionCell.appendChild(deleteButton);
                row.appendChild(actionCell);
                productsTableBody.appendChild(row);
            });
        }

        totalProducts.textContent = String(products.length);
    }

    function getBatchStatus(expiryDate) {
        const expiryDay = parseDate(expiryDate);
        const today = new Date();
        const todayDate = new Date(0);
        todayDate.setUTCHours(0, 0, 0, 0);
        todayDate.setUTCFullYear(today.getFullYear(), today.getMonth(), today.getDate());
        const daysRemaining = expiryDay - (todayDate.getTime() / 86400000);

        if (daysRemaining < 0) {
            return { label: "Expired", className: "expired" };
        }
        if (daysRemaining <= 7) {
            return { label: "Near Expiry", className: "near-expiry" };
        }
        return { label: "Valid", className: "" };
    }

    function renderBatches(products, batches) {
        renderQrBatchOptions(products, batches);
        renderDeliveryBatchOptions(batches);
        batchesTableBody.replaceChildren();

        if (batches.length === 0) {
            const row = document.createElement("tr");
            const cell = document.createElement("td");
            cell.colSpan = 7;
            cell.textContent = "No batches registered yet.";
            row.appendChild(cell);
            batchesTableBody.appendChild(row);
        } else {
            batches.forEach(batch => {
                const product = products.find(item => item.productId === batch.productId);
                if (!product) {
                    throw new Error("A batch refers to a product that no longer exists.");
                }

                const row = document.createElement("tr");
                [
                    batch.batchId,
                    product.productName,
                    batch.manufacturingDate,
                    batch.expiryDate,
                    String(batch.quantity)
                ].forEach(value => {
                    const cell = document.createElement("td");
                    cell.textContent = value;
                    row.appendChild(cell);
                });

                const statusCell = document.createElement("td");
                const status = getBatchStatus(batch.expiryDate);
                const statusBadge = document.createElement("span");
                statusBadge.className = `status ${status.className}`.trim();
                statusBadge.textContent = status.label;
                statusCell.appendChild(statusBadge);
                row.appendChild(statusCell);

                const actionCell = document.createElement("td");
                const deleteButton = document.createElement("button");
                deleteButton.type = "button";
                deleteButton.className = "delete-batch";
                deleteButton.textContent = "Delete";
                deleteButton.addEventListener("click", () => deleteBatch(batch.batchId));
                actionCell.appendChild(deleteButton);
                row.appendChild(actionCell);
                batchesTableBody.appendChild(row);
            });
        }

        totalBatches.textContent = String(batches.length);
        totalQrCodes.textContent = String(batches.filter(batch => batch.qrGenerated === true).length);
    }

    function showProductStorageError() {
        showMessage(productMessage, "Could not read or save products. Check browser storage permissions and try again.", true);
    }

    function showBatchStorageError() {
        showMessage(batchMessage, "Could not read or save batches. Check browser storage permissions and try again.", true);
    }

    function showNutritionStorageError() {
        showMessage(nutritionMessage, "Could not read or save nutrition information. Check browser storage permissions and try again.", true);
    }

    function showQrMessage(text, isError) {
        showMessage(qrMessage, text, isError);
    }

    function renderQrDetails(product, batch) {
        qrDetails.replaceChildren();
        [
            ["Product Name", product.productName],
            ["Product ID", product.productId],
            ["Batch ID", batch.batchId],
            ["Manufacturing Date", batch.manufacturingDate],
            ["Expiry Date", batch.expiryDate]
        ].forEach(([label, value]) => {
            const term = document.createElement("dt");
            term.textContent = label;
            const description = document.createElement("dd");
            description.textContent = value;
            qrDetails.append(term, description);
        });
    }

    function getQrImageDataUrl() {
        const canvas = qrCodeDisplay.querySelector("canvas");
        if (canvas) {
            return canvas.toDataURL("image/png");
        }

        const image = qrCodeDisplay.querySelector("img");
        if (image && image.src.indexOf("data:image/png") === 0) {
            return image.src;
        }

        throw new Error("The QR image is not available as a PNG.");
    }

    function generateQrCode() {
        const selectedBatchId = qrBatchSelect.value;
        if (!selectedBatchId) {
            showQrMessage("Select a registered batch first.", true);
            return;
        }

        let products;
        let batches;
        let batch;
        let product;
        try {
            products = readProducts();
            batches = readBatches();
            batch = batches.find(item => item.batchId === selectedBatchId);
            if (!batch) {
                showQrMessage("The selected batch is no longer available. Refresh the page and try again.", true);
                return;
            }

            product = products.find(item => item.productId === batch.productId);
            if (!product) {
                showQrMessage("The selected batch's product could not be found.", true);
                return;
            }
        } catch (error) {
            showQrMessage("Could not read the saved products and batches. Check browser storage and try again.", true);
            return;
        }

        if (typeof QRCode === "undefined") {
            showQrMessage("The QR code library could not be loaded.", true);
            return;
        }

        try {
            const identifier = `ECOTRACK:BATCH:${batch.batchId}`;
            qrCodeDisplay.replaceChildren();
            new QRCode(qrCodeDisplay, {
                text: identifier,
                width: 220,
                height: 220,
                colorDark: "#15803d",
                colorLight: "#ffffff",
                correctLevel: QRCode.CorrectLevel.M
            });

            const updatedBatches = batches.map(item =>
                item.batchId === batch.batchId ? { ...item, qrGenerated: true } : item
            );
            localStorage.setItem(batchesStorageKey, JSON.stringify(updatedBatches));
            renderBatches(products, updatedBatches);
            renderQrDetails(product, batch);
            displayedQrBatchId = batch.batchId;
            qrResult.hidden = false;
            downloadQrButton.disabled = false;
            showQrMessage("QR code generated successfully.", false);
        } catch (error) {
            clearQrResult();
            showQrMessage("Could not generate or save the QR code. Please try again.", true);
        }
    }

    function deleteProduct(productId) {
        try {
            const batches = readBatches();
            if (batches.some(batch => batch.productId === productId)) {
                showMessage(productMessage, "This product has registered batches. Delete those batches before deleting the product.", true);
                return;
            }
        } catch (error) {
            showProductStorageError();
            return;
        }

        if (!window.confirm(`Delete product "${productId}"? This cannot be undone.`)) {
            return;
        }

        try {
            const products = readProducts();
            const batches = readBatches();
            if (batches.some(batch => batch.productId === productId)) {
                showMessage(productMessage, "This product has registered batches. Delete those batches before deleting the product.", true);
                return;
            }

            const remainingProducts = products.filter(product => product.productId !== productId);
            localStorage.setItem(productsStorageKey, JSON.stringify(remainingProducts));
            renderProducts(remainingProducts);
            showMessage(productMessage, "Product deleted.", false);
        } catch (error) {
            showProductStorageError();
        }
    }

    function deleteBatch(batchId) {
        if (!window.confirm(`Delete batch "${batchId}"? This cannot be undone.`)) {
            return;
        }

        try {
            const products = readProducts();
            const batches = readBatches();
            const remainingBatches = batches.filter(batch => batch.batchId !== batchId);
            localStorage.setItem(batchesStorageKey, JSON.stringify(remainingBatches));
            renderBatches(products, remainingBatches);
            showMessage(batchMessage, "Batch deleted.", false);
        } catch (error) {
            showBatchStorageError();
        }
    }

    productForm.addEventListener("submit", event => {
        event.preventDefault();

        const priceValue = document.getElementById("productPrice").value;
        const product = {
            productName: document.getElementById("productName").value.trim(),
            productId: document.getElementById("productId").value.trim(),
            brandName: document.getElementById("brandName").value.trim(),
            category: document.getElementById("productCategory").value.trim(),
            description: document.getElementById("productDescription").value.trim(),
            pricePerUnit: Number(priceValue)
        };

        if (
            !product.productName ||
            !product.productId ||
            !product.brandName ||
            !product.category ||
            !product.description ||
            priceValue === "" ||
            !Number.isFinite(product.pricePerUnit) ||
            product.pricePerUnit < 0
        ) {
            showMessage(productMessage, "Please complete all product fields.", true);
            return;
        }

        try {
            const products = readProducts();
            const duplicateId = products.some(savedProduct =>
                savedProduct.productId.toLowerCase() === product.productId.toLowerCase()
            );
            if (duplicateId) {
                showMessage(productMessage, "That Product ID is already registered. Use a unique ID.", true);
                return;
            }

            const updatedProducts = [...products, product];
            localStorage.setItem(productsStorageKey, JSON.stringify(updatedProducts));
            renderProducts(updatedProducts);
            productForm.reset();
            showMessage(productMessage, "Product registered successfully.", false);
        } catch (error) {
            showProductStorageError();
        }
    });

    priceProductSelect.addEventListener("change", () => {
        try {
            const product = readProducts().find(item => item.productId === priceProductSelect.value);
            productPriceValue.value = product && product.pricePerUnit !== undefined
                ? String(product.pricePerUnit)
                : "";
            showMessage(priceMessage, "", false);
        } catch (error) {
            showMessage(priceMessage, "Could not read the saved products. Check browser storage and try again.", true);
        }
    });

    priceForm.addEventListener("submit", event => {
        event.preventDefault();

        const productId = priceProductSelect.value;
        const priceValue = productPriceValue.value;
        const pricePerUnit = Number(priceValue);
        if (!productId || priceValue === "" || !Number.isFinite(pricePerUnit) || pricePerUnit < 0) {
            showMessage(priceMessage, "Select a product and enter a non-negative unit price.", true);
            return;
        }

        try {
            const products = readProducts();
            if (!products.some(product => product.productId === productId)) {
                showMessage(priceMessage, "Select a registered product.", true);
                return;
            }

            const updatedProducts = products.map(product =>
                product.productId === productId ? { ...product, pricePerUnit } : product
            );
            localStorage.setItem(productsStorageKey, JSON.stringify(updatedProducts));
            renderProducts(updatedProducts);
            productPriceValue.value = String(pricePerUnit);
            showMessage(priceMessage, "Product unit price saved successfully.", false);
        } catch (error) {
            showMessage(priceMessage, "Could not read or save product prices. Check browser storage and try again.", true);
        }
    });

    nutritionProductSelect.addEventListener("change", () => {
        try {
            loadNutritionForSelectedProduct(readProducts());
        } catch (error) {
            clearNutritionFields();
            setNutritionFieldsDisabled(true);
            nutritionPreview.hidden = true;
            showNutritionStorageError();
        }
    });

    numericNutritionFields.forEach(field => {
        const input = document.getElementById(nutritionFieldIds[field]);
        input.addEventListener("input", () => {
            if (input.value !== "" && Number(input.value) < 0) {
                input.setCustomValidity("Enter zero or a positive value.");
                showMessage(nutritionMessage, "Nutrition values must be zero or greater.", true);
            } else {
                input.setCustomValidity("");
                const hasNegativeValue = numericNutritionFields.some(numericField => {
                    const value = document.getElementById(nutritionFieldIds[numericField]).value;
                    return value !== "" && Number(value) < 0;
                });
                if (hasNegativeValue) {
                    showMessage(nutritionMessage, "Nutrition values must be zero or greater.", true);
                } else if (nutritionMessage.textContent === "Nutrition values must be zero or greater.") {
                    nutritionMessage.textContent = "";
                    nutritionMessage.classList.remove("error", "success");
                }
            }
        });
    });

    nutritionForm.addEventListener("submit", event => {
        event.preventDefault();

        const productId = nutritionProductSelect.value;
        if (!productId) {
            showMessage(nutritionMessage, "Select a registered product before saving.", true);
            return;
        }

        const nutritionInfo = {};
        Object.keys(nutritionFieldIds).forEach(field => {
            nutritionInfo[field] = document.getElementById(nutritionFieldIds[field]).value.trim();
        });

        const hasInvalidNumber = numericNutritionFields.some(field =>
            nutritionInfo[field] !== "" &&
            (!Number.isFinite(Number(nutritionInfo[field])) || Number(nutritionInfo[field]) < 0)
        );
        if (hasInvalidNumber) {
            showMessage(nutritionMessage, "Nutrition values must be zero or greater.", true);
            return;
        }

        try {
            const products = readProducts();
            const selectedProduct = products.find(product => product.productId === productId);
            if (!selectedProduct) {
                showMessage(nutritionMessage, "That product is no longer registered. Refresh and try again.", true);
                return;
            }

            const updatedProducts = products.map(product =>
                product.productId === productId ? { ...product, nutritionInfo } : product
            );
            localStorage.setItem(productsStorageKey, JSON.stringify(updatedProducts));
            renderProducts(updatedProducts);
            showMessage(nutritionMessage, "Ingredients and nutrition information saved successfully.", false);
        } catch (error) {
            showNutritionStorageError();
        }
    });

    batchForm.addEventListener("submit", event => {
        event.preventDefault();

        const batch = {
            batchId: document.getElementById("batchId").value.trim(),
            productId: batchProductSelect.value,
            manufacturingDate: document.getElementById("manufacturingDate").value,
            expiryDate: document.getElementById("expiryDate").value,
            quantity: Number(document.getElementById("batchQuantity").value)
        };

        if (
            !batch.batchId ||
            !batch.productId ||
            !batch.manufacturingDate ||
            !batch.expiryDate ||
            !document.getElementById("batchQuantity").value
        ) {
            showMessage(batchMessage, "Please complete all batch fields.", true);
            return;
        }

        const manufacturingDay = parseDate(batch.manufacturingDate);
        const expiryDay = parseDate(batch.expiryDate);
        if (manufacturingDay === null || expiryDay === null || expiryDay <= manufacturingDay) {
            showMessage(batchMessage, "Expiry date must be later than the manufacturing date.", true);
            return;
        }

        if (!Number.isSafeInteger(batch.quantity) || batch.quantity <= 0) {
            showMessage(batchMessage, "Quantity must be a positive whole number.", true);
            return;
        }

        try {
            const products = readProducts();
            if (!products.some(product => product.productId === batch.productId)) {
                showMessage(batchMessage, "Select a registered product.", true);
                return;
            }

            const batches = readBatches();
            if (batches.some(savedBatch => savedBatch.batchId.toLowerCase() === batch.batchId.toLowerCase())) {
                showMessage(batchMessage, "That Batch ID is already registered. Use a unique ID.", true);
                return;
            }

            const updatedBatches = [...batches, batch];
            localStorage.setItem(batchesStorageKey, JSON.stringify(updatedBatches));
            renderBatches(products, updatedBatches);
            batchForm.reset();
            showMessage(batchMessage, "Batch registered successfully.", false);
        } catch (error) {
            showBatchStorageError();
        }
    });

    deliverySellerId.addEventListener("input", () => {
        try {
            updateDeliverySellerMatch(readSellerProfiles());
        } catch (error) {
            deliveryShopName.value = "";
            deliverySellerMatch.textContent = "";
            const message = error && typeof error.message === "string"
                ? error.message
                : String(error);
            showMessage(deliveryMessage, `Could not validate Seller ID: ${message}`, true);
        }
    });

    deliveryProductSelect.addEventListener("change", () => {
        try {
            renderDeliveryBatchOptions(readBatches());
        } catch (error) {
            showMessage(deliveryMessage, "Could not load batch options from browser storage.", true);
        }
    });

    deliveryForm.addEventListener("submit", submitDelivery);

    qrForm.addEventListener("submit", event => {
        event.preventDefault();
        generateQrCode();
    });

    qrBatchSelect.addEventListener("change", () => {
        clearQrResult();
        qrMessage.textContent = "";
        qrMessage.classList.remove("error", "success");
    });

    downloadQrButton.addEventListener("click", () => {
        if (!displayedQrBatchId || downloadQrButton.disabled) {
            showQrMessage("Generate a QR code before downloading.", true);
            return;
        }

        try {
            const link = document.createElement("a");
            const safeBatchId = displayedQrBatchId.replace(/[^a-z0-9_-]/gi, "_");
            link.href = getQrImageDataUrl();
            link.download = `EcoTrack-${safeBatchId}.png`;
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            showQrMessage("Could not download the QR code as a PNG.", true);
        }
    });

    try {
        displayProducerProfile(readProducerProfile());
    } catch (error) {
        setProfileEditMode(false);
        editProfileButton.disabled = true;
        showMessage(profileMessage, "Could not load the Producer profile. Check browser storage and try again.", true);
    }

    let products;
    try {
        products = readProducts();
        renderProducts(products);
    } catch (error) {
        showProductStorageError();
        showBatchStorageError();
        return;
    }

    try {
        renderBatches(products, readBatches());
    } catch (error) {
        showBatchStorageError();
    }

    try {
        refreshDeliverySection(products, readBatches());
    } catch (error) {
        const message = error && typeof error.message === "string"
            ? error.message
            : String(error);
        showMessage(deliveryMessage, `Could not load delivery records: ${message}`, true);
    }

    window.addEventListener("storage", event => {
        if (
            event.key === deliveriesStorageKey ||
            event.key === sellerProfilesStorageKey ||
            event.key === sellerProfileStorageKey ||
            event.key === productsStorageKey ||
            event.key === batchesStorageKey ||
            event.key === producerProfileStorageKey
        ) {
            try {
                refreshDeliverySection(readProducts(), readBatches());
            } catch (error) {
                const message = error && typeof error.message === "string"
                    ? error.message
                    : String(error);
                showMessage(deliveryMessage, `Could not refresh delivery records: ${message}`, true);
            }
        }
    });
})();
