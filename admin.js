"use strict";

(() => {
    const dustbinsStorageKey = "ecotrackDustbins";
    const dustbinForm = document.getElementById("dustbinForm");
    const locationInput = document.getElementById("dustbinLocation");
    const wasteTypeSelect = document.getElementById("dustbinWasteType");
    const dustbinMessage = document.getElementById("dustbinMessage");
    const dustbinTableBody = document.getElementById("dustbinTableBody");
    const dustbinQrResult = document.getElementById("dustbinQrResult");
    const dustbinQrTitle = document.getElementById("dustbinQrTitle");
    const dustbinQrDetails = document.getElementById("dustbinQrDetails");
    const dustbinQrCode = document.getElementById("dustbinQrCode");
    const downloadDustbinQrButton = document.getElementById("downloadDustbinQr");
    const useCurrentLocationButton = document.getElementById("useCurrentLocation");
    const locationCoordinatesMessage = document.getElementById("locationCoordinates");
    const dustbinMapElement = document.getElementById("dustbinMap");
    const dustbinMapStatus = document.getElementById("dustbinMapStatus");
    let displayedDustbinId = null;
    let dustbinMap = null;
    let selectedLocationMarker = null;
    let selectedCoordinates = null;

    function getErrorMessage(error) {
        return error && typeof error.message === "string" && error.message
            ? error.message
            : String(error);
    }

    function showMessage(message, isError) {
        dustbinMessage.textContent = message;
        dustbinMessage.classList.toggle("error", isError);
        dustbinMessage.classList.toggle("success", !isError);
    }

    function readDustbins() {
        const savedDustbins = localStorage.getItem(dustbinsStorageKey);
        if (savedDustbins === null) {
            return [];
        }

        const dustbins = JSON.parse(savedDustbins);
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
            !hasValidCoordinates(dustbin)
        )) {
            throw new Error("Saved dustbin records are invalid.");
        }

        return dustbins;
    }

    function hasValidCoordinates(dustbin) {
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

    function hasSelectedCoordinatePair(coordinates) {
        return Boolean(coordinates) &&
            Number.isFinite(coordinates.latitude) &&
            coordinates.latitude >= -90 && coordinates.latitude <= 90 &&
            Number.isFinite(coordinates.longitude) &&
            coordinates.longitude >= -180 && coordinates.longitude <= 180;
    }

    function getLocationName(dustbin) {
        return typeof dustbin.locationName === "string" && dustbin.locationName.trim()
            ? dustbin.locationName.trim()
            : dustbin.location;
    }

    function showCoordinateMessage(message, isError) {
        locationCoordinatesMessage.textContent = message;
        locationCoordinatesMessage.classList.toggle("error", isError);
        locationCoordinatesMessage.classList.toggle("success", !isError);
    }

    function setDustbinMapStatus(message, state) {
        dustbinMapStatus.textContent = message;
        dustbinMapStatus.classList.toggle("error", state === "error");
        dustbinMapStatus.classList.toggle("success", state === "success");
    }

    function addOpenStreetMapTiles(map) {
        if (window.location.protocol === "file:") {
            setDustbinMapStatus(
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
            setDustbinMapStatus("Loading OpenStreetMap tiles...", "");
        });
        tiles.on("tileerror", () => {
            if (tileErrorSeen) {
                return;
            }
            tileErrorSeen = true;
            setDustbinMapStatus(
                "Map tiles could not be loaded. Check network access and ensure this page is served from localhost or HTTPS with its Referer intact.",
                "error"
            );
        });
        tiles.on("load", () => {
            if (!tileErrorSeen) {
                setDustbinMapStatus("Map tiles loaded.", "success");
            }
        });
        tiles.addTo(map);
    }

    function setLocationSelection(latitude, longitude, zoom) {
        if (
            !Number.isFinite(latitude) || latitude < -90 || latitude > 90 ||
            !Number.isFinite(longitude) || longitude < -180 || longitude > 180
        ) {
            showCoordinateMessage("The selected coordinates are invalid.", true);
            return;
        }

        selectedCoordinates = { latitude, longitude };
        if (dustbinMap) {
            if (!selectedLocationMarker) {
                selectedLocationMarker = L.marker([latitude, longitude]).addTo(dustbinMap);
            } else {
                selectedLocationMarker.setLatLng([latitude, longitude]);
            }
            if (Number.isFinite(zoom)) {
                dustbinMap.setView([latitude, longitude], zoom);
            }
        }
        showCoordinateMessage(
            `Selected coordinates: ${latitude.toFixed(6)}, ${longitude.toFixed(6)}`,
            false
        );
    }

    function initializeDustbinMap() {
        if (dustbinMap) {
            dustbinMap.invalidateSize();
            return;
        }

        if (!dustbinMapElement) {
            return;
        }

        if (typeof L === "undefined") {
            showCoordinateMessage("The map library could not be loaded. Use current location or try again with an internet connection.", true);
            setDustbinMapStatus("The map library could not be loaded.", "error");
            return;
        }

        dustbinMap = L.map(dustbinMapElement).setView([20.5937, 78.9629], 5);
        dustbinMap.on("click", event => {
            setLocationSelection(event.latlng.lat, event.latlng.lng);
        });
        addOpenStreetMapTiles(dustbinMap);
    }

    function useCurrentLocation() {
        if (!navigator.geolocation) {
            showCoordinateMessage("Geolocation is not supported by this browser. Select a point on the map instead.", true);
            return;
        }

        useCurrentLocationButton.disabled = true;
        showCoordinateMessage("Requesting location permission...", false);
        navigator.geolocation.getCurrentPosition(
            position => {
                useCurrentLocationButton.disabled = false;
                setLocationSelection(
                    position.coords.latitude,
                    position.coords.longitude,
                    16
                );
            },
            error => {
                useCurrentLocationButton.disabled = false;
                console.warn("EcoTrack admin geolocation error:", {
                    code: error.code,
                    message: error.message
                });
                const message = error.code === error.PERMISSION_DENIED
                    ? "Location permission was denied. Select a point on the map instead."
                    : error.code === error.POSITION_UNAVAILABLE
                        ? "Your location is unavailable. Select a point on the map instead."
                        : "Location lookup timed out. Select a point on the map instead.";
                showCoordinateMessage(message, true);
            },
            { enableHighAccuracy: true, timeout: 30000, maximumAge: 0 }
        );
    }

    function clearLocationSelection() {
        selectedCoordinates = null;
        if (selectedLocationMarker && dustbinMap) {
            dustbinMap.removeLayer(selectedLocationMarker);
        }
        selectedLocationMarker = null;
        showCoordinateMessage("Select a point on the map or use your current location.", false);
    }

    function createDustbinId(dustbins) {
        const existingIds = new Set(dustbins.map(dustbin => dustbin.dustbinId));
        const largestNumber = dustbins.reduce((largest, dustbin) => {
            const match = /^DB(\d+)$/.exec(dustbin.dustbinId);
            return match ? Math.max(largest, Number(match[1])) : largest;
        }, 0);
        let nextNumber = largestNumber + 1;
        let dustbinId = `DB${String(nextNumber).padStart(3, "0")}`;
        while (existingIds.has(dustbinId)) {
            nextNumber += 1;
            dustbinId = `DB${String(nextNumber).padStart(3, "0")}`;
        }
        return dustbinId;
    }

    function clearQrResult() {
        dustbinQrCode.replaceChildren();
        dustbinQrResult.hidden = true;
        downloadDustbinQrButton.disabled = true;
        displayedDustbinId = null;
    }

    function renderQrCode(dustbin) {
        if (typeof QRCode === "undefined") {
            throw new Error("The QR code library could not be loaded.");
        }

        const payload = `ECOTRACK:DUSTBIN:${dustbin.dustbinId}`;
        dustbinQrCode.replaceChildren();
        new QRCode(dustbinQrCode, {
            text: payload,
            width: 160,
            height: 160,
            colorDark: "#14532d",
            colorLight: "#ffffff",
            correctLevel: QRCode.CorrectLevel.M
        });
        dustbinQrTitle.textContent = `Dustbin QR Code: ${dustbin.dustbinId}`;
        dustbinQrDetails.textContent = `${getLocationName(dustbin)} · ${dustbin.wasteType} · ${payload}`;
        dustbinQrResult.hidden = false;
        downloadDustbinQrButton.disabled = false;
        displayedDustbinId = dustbin.dustbinId;
    }

    function renderDustbins(dustbins) {
        dustbinTableBody.replaceChildren();
        if (dustbins.length === 0) {
            const row = document.createElement("tr");
            const cell = document.createElement("td");
            cell.colSpan = 6;
            cell.textContent = "No dustbins have been registered.";
            row.appendChild(cell);
            dustbinTableBody.appendChild(row);
            return;
        }

        dustbins.forEach(dustbin => {
            const row = document.createElement("tr");
            const coordinates = hasValidCoordinates(dustbin) &&
                Number.isFinite(dustbin.latitude) &&
                Number.isFinite(dustbin.longitude)
                ? `${dustbin.latitude.toFixed(5)}, ${dustbin.longitude.toFixed(5)}`
                : "Not set";
            [
                dustbin.dustbinId,
                getLocationName(dustbin),
                coordinates,
                dustbin.wasteType
            ].forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            const statusCell = document.createElement("td");
            const status = document.createElement("span");
            status.className = `dustbin-status ${dustbin.active ? "active" : "inactive"}`;
            status.textContent = dustbin.active ? "Active" : "Inactive";
            statusCell.appendChild(status);
            row.appendChild(statusCell);

            const actionsCell = document.createElement("td");
            const actions = document.createElement("div");
            actions.className = "row-actions";
            const qrButton = document.createElement("button");
            qrButton.type = "button";
            qrButton.className = "secondary-btn";
            qrButton.textContent = "Show QR";
            qrButton.addEventListener("click", () => {
                try {
                    renderQrCode(dustbin);
                    showMessage(`QR code ready for ${dustbin.dustbinId}.`, false);
                } catch (error) {
                    showMessage(`Could not generate the dustbin QR code: ${getErrorMessage(error)}`, true);
                }
            });
            const toggleButton = document.createElement("button");
            toggleButton.type = "button";
            toggleButton.className = "secondary-btn";
            toggleButton.textContent = dustbin.active ? "Deactivate" : "Activate";
            toggleButton.addEventListener("click", () => toggleDustbin(dustbin.dustbinId));
            actions.append(qrButton, toggleButton);
            actionsCell.appendChild(actions);
            row.appendChild(actionsCell);
            dustbinTableBody.appendChild(row);
        });
    }

    function refreshDustbins() {
        try {
            const dustbins = readDustbins();
            renderDustbins(dustbins);
            if (displayedDustbinId) {
                const current = dustbins.find(dustbin => dustbin.dustbinId === displayedDustbinId);
                if (current) {
                    renderQrCode(current);
                } else {
                    clearQrResult();
                }
            }
        } catch (error) {
            dustbinTableBody.replaceChildren();
            showMessage(`Could not load dustbins: ${getErrorMessage(error)}`, true);
        }
    }

    function toggleDustbin(dustbinId) {
        try {
            const dustbins = readDustbins();
            const currentDustbin = dustbins.find(dustbin => dustbin.dustbinId === dustbinId);
            if (!currentDustbin) {
                throw new Error("That dustbin is no longer registered.");
            }

            const updatedDustbins = dustbins.map(dustbin =>
                dustbin.dustbinId === dustbinId
                    ? { ...dustbin, active: !dustbin.active }
                    : dustbin
            );
            localStorage.setItem(dustbinsStorageKey, JSON.stringify(updatedDustbins));
            renderDustbins(updatedDustbins);
            showMessage(
                `${dustbinId} is now ${currentDustbin.active ? "inactive" : "active"}.`,
                false
            );
        } catch (error) {
            showMessage(`Could not update dustbin status: ${getErrorMessage(error)}`, true);
        }
    }

    function registerDustbin(event) {
        event.preventDefault();
        const location = locationInput.value.trim();
        const wasteType = wasteTypeSelect.value;
        if (!location || !wasteType) {
            showMessage("Enter a location name and select a waste type.", true);
            return;
        }
        if (!hasSelectedCoordinatePair(selectedCoordinates)) {
            showMessage("Select a location on the map or use your current location before registering.", true);
            return;
        }

        try {
            const dustbins = readDustbins();
            const dustbin = {
                dustbinId: createDustbinId(dustbins),
                locationName: location,
                location,
                latitude: selectedCoordinates.latitude,
                longitude: selectedCoordinates.longitude,
                wasteType,
                active: true,
                createdAt: new Date().toISOString()
            };
            const updatedDustbins = [...dustbins, dustbin];
            renderQrCode(dustbin);
            localStorage.setItem(dustbinsStorageKey, JSON.stringify(updatedDustbins));
            renderDustbins(updatedDustbins);
            dustbinForm.reset();
            clearLocationSelection();
            showMessage(`${dustbin.dustbinId} registered and QR code generated.`, false);
        } catch (error) {
            clearQrResult();
            showMessage(`Could not register the dustbin: ${getErrorMessage(error)}`, true);
        }
    }

    function downloadQrCode() {
        if (!displayedDustbinId) {
            showMessage("Generate or show a dustbin QR code before downloading.", true);
            return;
        }

        try {
            const canvas = dustbinQrCode.querySelector("canvas");
            const image = dustbinQrCode.querySelector("img");
            const dataUrl = canvas
                ? canvas.toDataURL("image/png")
                : image && image.src.startsWith("data:image/png")
                    ? image.src
                    : null;
            if (!dataUrl) {
                throw new Error("The QR image is not available as a PNG.");
            }

            const link = document.createElement("a");
            link.href = dataUrl;
            link.download = `${displayedDustbinId}-QR.png`;
            document.body.appendChild(link);
            link.click();
            link.remove();
            showMessage("Dustbin QR download started.", false);
        } catch (error) {
            showMessage(`Could not download the dustbin QR code: ${getErrorMessage(error)}`, true);
        }
    }

    dustbinForm.addEventListener("submit", registerDustbin);
    downloadDustbinQrButton.addEventListener("click", downloadQrCode);
    useCurrentLocationButton.addEventListener("click", useCurrentLocation);
    window.addEventListener("storage", event => {
        if (event.key === dustbinsStorageKey) {
            refreshDustbins();
        }
    });

    initializeDustbinMap();
    refreshDustbins();
})();
