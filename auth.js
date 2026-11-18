"use strict";

(() => {
    const accountsStorageKey = "ecotrackAuthAccounts";
    const sessionStorageKey = "ecotrackSession";
    const profileStorageKeys = {
        Producer: "ecotrackProducerProfile",
        Seller: "ecotrackSellerProfile"
    };
    const profilesStorageKeys = {
        Producer: "ecotrackProducerProfiles",
        Seller: "ecotrackSellerProfiles"
    };
    const accountRoles = ["Producer", "Seller", "Customer", "Admin"];
    const dashboardPaths = {
        Producer: "producer.html",
        Seller: "seller.html"
    };
    const passwordIterations = 210000;
    const byteToHex = bytes =>
        Array.from(bytes, value => value.toString(16).padStart(2, "0")).join("");

    function randomBytes(length) {
        if (!window.crypto || typeof window.crypto.getRandomValues !== "function") {
            throw new Error("Secure browser randomness is unavailable. Use localhost or HTTPS.");
        }
        const bytes = new Uint8Array(length);
        window.crypto.getRandomValues(bytes);
        return bytes;
    }

    function getPasswordHash(password, salt) {
        if (!window.crypto || !window.crypto.subtle) {
            throw new Error("Secure password hashing is unavailable. Use localhost or HTTPS.");
        }
        const keyMaterial = window.crypto.subtle.importKey(
            "raw",
            new TextEncoder().encode(password),
            "PBKDF2",
            false,
            ["deriveBits"]
        );
        return keyMaterial.then(key =>
            window.crypto.subtle.deriveBits(
                {
                    name: "PBKDF2",
                    salt,
                    iterations: passwordIterations,
                    hash: "SHA-256"
                },
                key,
                256
            )
        );
    }

    function readAccounts() {
        const savedAccounts = localStorage.getItem(accountsStorageKey);
        if (savedAccounts === null) {
            return [];
        }
        const accounts = JSON.parse(savedAccounts);
        if (!Array.isArray(accounts) || accounts.some(account =>
            !account ||
            !accountRoles.includes(account.role) ||
            typeof account.email !== "string" ||
            typeof account.profileId !== "string" ||
            typeof account.salt !== "string" ||
            !/^[0-9a-f]{32}$/i.test(account.salt) ||
            typeof account.passwordHash !== "string" ||
            !/^[0-9a-f]{64}$/i.test(account.passwordHash) ||
            account.iterations !== passwordIterations ||
            typeof account.createdAt !== "string"
        )) {
            throw new Error("Saved EcoTrack account records are invalid.");
        }
        return accounts;
    }

    function validateProfile(role, profile) {
        const idField = role === "Producer"
            ? "producerId"
            : "sellerId";
        if (!profile || typeof profile[idField] !== "string" || !profile[idField].trim()) {
            throw new Error(`The saved ${role} profile is invalid.`);
        }
        if (role === "Producer" && [
            "companyName",
            "ownerName",
            "email",
            "phone",
            "address",
            "city",
            "state",
            "registrationNumber",
            "fssaiNumber"
        ].some(field => typeof profile[field] !== "string")) {
            throw new Error("The saved Producer profile is invalid.");
        }
        if (role === "Seller" && [
            "sellerName",
            "shopName",
            "email",
            "location"
        ].some(field => typeof profile[field] !== "string")) {
            throw new Error("The saved Seller profile is invalid.");
        }
        return profile;
    }

    function readProfile(role) {
        const key = profileStorageKeys[role];
        const savedProfile = key ? localStorage.getItem(key) : null;
        if (savedProfile === null) {
            return null;
        }
        return validateProfile(role, JSON.parse(savedProfile));
    }

    function profileIdFor(role, profile) {
        return role === "Producer" ? profile.producerId : profile.sellerId;
    }

    function readRoleProfiles(role) {
        const key = profilesStorageKeys[role];
        const savedProfiles = localStorage.getItem(key);
        const profiles = savedProfiles === null ? [] : JSON.parse(savedProfiles);
        if (!Array.isArray(profiles)) {
            throw new Error(`Saved ${role} profiles are invalid.`);
        }
        profiles.forEach(profile => validateProfile(role, profile));
        const activeProfile = readProfile(role);
        if (activeProfile && !profiles.some(profile =>
            profileIdFor(role, profile) === profileIdFor(role, activeProfile)
        )) {
            profiles.push(activeProfile);
        }
        return profiles;
    }

    function writeRoleProfiles(role, profiles) {
        localStorage.setItem(profilesStorageKeys[role], JSON.stringify(profiles));
    }

    function saveRoleProfile(role, profile) {
        validateProfile(role, profile);
        const profiles = readRoleProfiles(role);
        const profileId = profileIdFor(role, profile);
        const index = profiles.findIndex(item => profileIdFor(role, item) === profileId);
        if (index < 0) {
            profiles.push(profile);
        } else {
            profiles[index] = profile;
        }
        writeRoleProfiles(role, profiles);
        localStorage.setItem(profileStorageKeys[role], JSON.stringify(profile));
    }

    function activateProfile(role, profileId) {
        const profile = readRoleProfiles(role).find(item =>
            profileIdFor(role, item) === profileId
        );
        if (!profile) {
            throw new Error(`The ${role} profile for this account could not be found.`);
        }
        localStorage.setItem(profileStorageKeys[role], JSON.stringify(profile));
    }

    function nextSequentialId(role, profiles, accounts) {
        const prefix = role === "Producer" ? "PR" : "SL";
        const usedIds = new Set([
            ...profiles.map(profile => profileIdFor(role, profile)),
            ...accounts
                .filter(account => account.role === role)
                .map(account => account.profileId)
        ]);
        let nextNumber = profiles.reduce((largest, profile) => {
            const match = new RegExp(`^${prefix}(\\d+)$`, "i").exec(profileIdFor(role, profile));
            return match ? Math.max(largest, Number(match[1])) : largest;
        }, 0);
        accounts.forEach(account => {
            if (account.role === role) {
                const match = new RegExp(`^${prefix}(\\d+)$`, "i").exec(account.profileId);
                if (match) {
                    nextNumber = Math.max(nextNumber, Number(match[1]));
                }
            }
        });
        let candidate;
        do {
            nextNumber += 1;
            candidate = `${prefix}${String(nextNumber).padStart(3, "0")}`;
        } while (usedIds.has(candidate));
        return candidate;
    }

    function createProfile(role, businessName, email, profiles, accounts) {
        const profileId = nextSequentialId(role, profiles, accounts);
        if (role === "Producer") {
            return {
                producerId: profileId,
                companyName: businessName,
                ownerName: businessName,
                email,
                phone: "",
                address: "",
                city: "",
                state: "",
                registrationNumber: "",
                fssaiNumber: ""
            };
        }
        return {
            sellerId: profileId,
            sellerName: businessName,
            shopName: businessName,
            email,
            location: "Bengaluru"
        };
    }

    function getOrCreateProfile(role, businessName, email, accounts) {
        const profiles = readRoleProfiles(role);
        const normalizedEmail = email.toLowerCase();
        const unclaimedProfiles = profiles.filter(profile =>
            !accounts.some(account =>
                account.role === role && account.profileId === profileIdFor(role, profile)
            )
        );
        let profile = unclaimedProfiles.find(item =>
            typeof item.email === "string" &&
            item.email.trim().toLowerCase() === normalizedEmail
        );
        if (!profile) {
            profile = unclaimedProfiles.find(item => !item.email.trim());
        }
        if (profile) {
            const existingEmail = profile.email.trim().toLowerCase();
            if (existingEmail && existingEmail !== normalizedEmail) {
                profile = null;
            }
        }
        if (!profile) {
            profile = createProfile(role, businessName, email, profiles, accounts);
        }
        profile = role === "Producer"
            ? {
                ...profile,
                companyName: profile.companyName || businessName,
                ownerName: profile.ownerName || businessName,
                email: profile.email || email
            }
            : {
                ...profile,
                sellerName: profile.sellerName || businessName,
                shopName: profile.shopName || businessName,
                email: profile.email || email
            };
        validateProfile(role, profile);
        const profileId = profileIdFor(role, profile);
        const existingIndex = profiles.findIndex(item =>
            profileIdFor(role, item) === profileId
        );
        if (existingIndex < 0) {
            profiles.push(profile);
        } else {
            profiles[existingIndex] = profile;
        }
        writeRoleProfiles(role, profiles);
        localStorage.setItem(profileStorageKeys[role], JSON.stringify(profile));
        return profile;
    }

    function setSession(account) {
        const session = {
            version: 1,
            role: account.role,
            email: account.email,
            profileId: account.profileId,
            signedInAt: new Date().toISOString()
        };
        sessionStorage.setItem(sessionStorageKey, JSON.stringify(session));
    }

    function getSession() {
        const rawSession = sessionStorage.getItem(sessionStorageKey);
        if (rawSession === null) {
            return null;
        }
        const session = JSON.parse(rawSession);
        if (
            !session ||
            session.version !== 1 ||
            !Object.prototype.hasOwnProperty.call(dashboardPaths, session.role) ||
            typeof session.email !== "string" ||
            typeof session.profileId !== "string"
        ) {
            throw new Error("The saved session is invalid. Please log in again.");
        }
        const account = readAccounts().find(item =>
            item.role === session.role &&
            item.email.toLowerCase() === session.email.toLowerCase() &&
            item.profileId === session.profileId
        );
        if (!account) {
            return null;
        }
        const accountProfiles = readRoleProfiles(session.role);
        if (!accountProfiles.some(profile => profileIdFor(session.role, profile) === session.profileId)) {
            return null;
        }
        return session;
    }

    function requireRole(role) {
        try {
            const session = getSession();
            if (session && session.role === role) {
                activateProfile(role, session.profileId);
                return true;
            }
        } catch (error) {
            sessionStorage.removeItem(sessionStorageKey);
        }
        const returnPath = dashboardPaths[role];
        window.location.replace(`login.html?role=${encodeURIComponent(role)}&return=${encodeURIComponent(returnPath)}`);
        return false;
    }

    function showAuthMessage(message, type) {
        const element = document.getElementById("authMessage");
        if (!element) {
            return;
        }
        element.textContent = message;
        element.classList.toggle("error", type === "error");
        element.classList.toggle("success", type === "success");
    }

    function updateRegistrationAvailability() {
        const role = document.getElementById("authRole").value;
        const hint = document.getElementById("registrationAvailability");
        hint.textContent = `A unique ${role} ID is assigned when you register.`;
    }

    async function register(event) {
        event.preventDefault();
        const role = document.getElementById("authRole").value;
        const businessName = document.getElementById("registerBusinessName").value.trim();
        const email = document.getElementById("registerEmail").value.trim();
        const password = document.getElementById("registerPassword").value;
        const confirmation = document.getElementById("registerPasswordConfirm").value;
        const emailInput = document.getElementById("registerEmail");

        if (!Object.prototype.hasOwnProperty.call(dashboardPaths, role)) {
            showAuthMessage("Select Producer or Seller to register.", "error");
            return;
        }
        if (!businessName || !emailInput.checkValidity()) {
            showAuthMessage("Enter a business name and a valid email address.", "error");
            return;
        }
        if (password.length < 10) {
            showAuthMessage("Choose a password with at least 10 characters.", "error");
            return;
        }
        if (password !== confirmation) {
            showAuthMessage("The passwords do not match.", "error");
            return;
        }

        try {
            const normalizedEmail = email.toLowerCase();
            const accounts = readAccounts();
            if (!window.crypto || !window.crypto.subtle) {
                throw new Error("Secure password hashing is unavailable. Use localhost or HTTPS.");
            }
            if (accounts.some(account => account.email.toLowerCase() === normalizedEmail)) {
                throw new Error("An account with this email already exists in this browser.");
            }
            const profile = getOrCreateProfile(role, businessName, email, accounts);
            if (accounts.some(account =>
                account.role === role && account.profileId === profileIdFor(role, profile)
            )) {
                throw new Error(`This ${role} profile already has an account.`);
            }
            const salt = randomBytes(16);
            const digest = new Uint8Array(await getPasswordHash(password, salt));
            const profileId = profileIdFor(role, profile);
            const account = {
                role,
                email: normalizedEmail,
                profileId,
                salt: byteToHex(salt),
                passwordHash: byteToHex(digest),
                iterations: passwordIterations,
                createdAt: new Date().toISOString()
            };
            localStorage.setItem(accountsStorageKey, JSON.stringify([...accounts, account]));
            activateProfile(role, profileId);
            setSession(account);
            const dashboardLink = document.getElementById("openDashboardLink");
            dashboardLink.href = `${dashboardPaths[role]}#profile`;
            dashboardLink.hidden = false;
            showAuthMessage(
                `Registration complete. Your ${role} ID is ${profileId}. Save this ID; you can also use it to log in.`,
                "success"
            );
        } catch (error) {
            showAuthMessage(`Could not create account: ${error.message || String(error)}`, "error");
        }
    }

    async function login(event) {
        event.preventDefault();
        const role = document.getElementById("authRole").value;
        const identity = document.getElementById("loginIdentity").value.trim().toLowerCase();
        const password = document.getElementById("loginPassword").value;
        try {
            const account = readAccounts().find(item =>
                item.role === role &&
                (item.email.toLowerCase() === identity ||
                    item.profileId.toLowerCase() === identity)
            );
            if (!account) {
                throw new Error("No matching account was found for this role and email or ID.");
            }
            const digest = new Uint8Array(await getPasswordHash(
                password,
                Uint8Array.from(account.salt.match(/.{2}/g), byte => parseInt(byte, 16))
            ));
            const expected = account.passwordHash.toLowerCase();
            const actual = byteToHex(digest);
            let difference = expected.length ^ actual.length;
            for (let index = 0; index < Math.min(expected.length, actual.length); index += 1) {
                difference |= expected.charCodeAt(index) ^ actual.charCodeAt(index);
            }
            if (difference !== 0) {
                throw new Error("The email or password is incorrect.");
            }
            activateProfile(role, account.profileId);
            setSession(account);
            const requestedPath = new URLSearchParams(window.location.search).get("return");
            const destination = requestedPath === dashboardPaths[role]
                ? requestedPath
                : dashboardPaths[role];
            window.location.assign(destination);
        } catch (error) {
            showAuthMessage(`Could not log in: ${error.message || String(error)}`, "error");
        }
    }

    function updateRoleProfile(role, profile) {
        saveRoleProfile(role, profile);
    }

    function updateAccountEmail(role, profileId, email) {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            throw new Error("Enter a valid email address.");
        }
        const accounts = readAccounts();
        const accountIndex = accounts.findIndex(item =>
            item.role === role && item.profileId === profileId
        );
        if (accountIndex < 0) {
            return;
        }
        const normalizedEmail = email.trim().toLowerCase();
        if (accounts.some((account, index) =>
            index !== accountIndex && account.email.toLowerCase() === normalizedEmail
        )) {
            throw new Error("That email address is already used by another EcoTrack account.");
        }
        const updatedAccounts = accounts.slice();
        updatedAccounts[accountIndex] = { ...updatedAccounts[accountIndex], email: normalizedEmail };
        localStorage.setItem(accountsStorageKey, JSON.stringify(updatedAccounts));
        const rawSession = sessionStorage.getItem(sessionStorageKey);
        if (rawSession !== null) {
            const session = JSON.parse(rawSession);
            if (session.role === role && session.profileId === profileId) {
                session.email = normalizedEmail;
                sessionStorage.setItem(sessionStorageKey, JSON.stringify(session));
            }
        }
    }

    function logout() {
        sessionStorage.removeItem(sessionStorageKey);
    }

    window.EcoTrackAuth = {
        requireRole,
        updateAccountEmail,
        updateRoleProfile,
        logout
    };

    const roleSelect = document.getElementById("authRole");
    const loginForm = document.getElementById("loginForm");
    const registerForm = document.getElementById("registerForm");
    if (roleSelect && loginForm && registerForm) {
        const requestedRole = new URLSearchParams(window.location.search).get("role");
        if (Object.prototype.hasOwnProperty.call(dashboardPaths, requestedRole)) {
            roleSelect.value = requestedRole;
        }
        roleSelect.addEventListener("change", updateRegistrationAvailability);
        loginForm.addEventListener("submit", login);
        registerForm.addEventListener("submit", register);
        updateRegistrationAvailability();
    }

    document.querySelectorAll("[data-logout]").forEach(link => {
        link.addEventListener("click", event => {
            event.preventDefault();
            try {
                logout();
                window.location.assign("index.html");
            } catch (error) {
                showAuthMessage(`Could not end the session: ${error.message || String(error)}`, "error");
            }
        });
    });
})();
