/* Cite with Omit Author (Zotero plugin)
 *
 * Adds the integration command "addEditCitationOmitAuthor". A Word or LibreOffice
 * macro sends it through Zotero's own add-in (see README for the macros).
 * It opens the normal citation dialog (same as Add/Edit Citation). Every item you
 * add in that dialog gets "Omit Author" ticked; you can still untick it per item.
 * Items already in a citation you are editing are left as they are.
 * The normal Add/Edit Citation command is not changed.
 */
/* global Zotero, Services */

var COMMAND = "addEditCitationOmitAuthor";
var DIALOG_URL = "chrome://zotero/content/integration/citationDialog.xhtml";

var omitAuthorPending = false;
var windowObserver = null;

function log(msg) {
	Zotero.debug("Cite with Omit Author: " + msg);
}

function install() {}

function uninstall() {}

function startup() {
	Zotero.Integration.Interface.prototype[COMMAND] = async function () {
		omitAuthorPending = true;
		try {
			return await this.addEditCitation();
		}
		finally {
			omitAuthorPending = false;
		}
	};

	windowObserver = {
		observe(subject, topic) {
			if (topic !== "domwindowopened" || !omitAuthorPending) return;
			watchForCitationDialog(subject);
		}
	};
	Services.ww.registerNotification(windowObserver);
	log("started");
}

function shutdown() {
	if (windowObserver) {
		Services.ww.unregisterNotification(windowObserver);
		windowObserver = null;
	}
	if (Zotero.Integration && Zotero.Integration.Interface) {
		delete Zotero.Integration.Interface.prototype[COMMAND];
	}
	omitAuthorPending = false;
}

function watchForCitationDialog(win) {
	let onLoad = function () {
		let href = String(win.location.href);
		if (href === "about:blank") {
			// The real document has not loaded yet
			win.addEventListener("load", onLoad, { once: true });
			return;
		}
		if (href.startsWith(DIALOG_URL)) {
			patchDialog(win);
		}
	};
	win.addEventListener("load", onLoad, { once: true });
}

function patchDialog(win) {
	let IOManager = win.IOManager;
	let CitationDataManager = win.CitationDataManager;
	let DIALOG_STATE = win.DIALOG_STATE;
	if (!IOManager || typeof IOManager.addItemsToCitation != "function"
			|| !CitationDataManager || typeof CitationDataManager.addItems != "function"
			|| !DIALOG_STATE || typeof DIALOG_STATE.isCitingItems != "function") {
		log("citation dialog code not recognised; Omit Author will not be pre-ticked");
		return;
	}

	// Count calls coming from the user adding items, so items already in an
	// edited citation (loaded through CitationDataManager.addItems at start-up)
	// are not touched.
	let userAdding = 0;

	let originalAddItemsToCitation = IOManager.addItemsToCitation;
	IOManager.addItemsToCitation = async function (...args) {
		userAdding++;
		try {
			return await originalAddItemsToCitation.apply(this, args);
		}
		finally {
			userAdding--;
		}
	};

	let originalAddItems = CitationDataManager.addItems;
	CitationDataManager.addItems = function (...args) {
		let options = args[0];
		if (userAdding > 0 && DIALOG_STATE.isCitingItems() && options && options.bubbleItems) {
			for (let bubbleItem of options.bubbleItems) {
				bubbleItem.suppressAuthor = true;
				if (typeof bubbleItem.updateBubbleString == "function") {
					bubbleItem.updateBubbleString();
				}
			}
		}
		return originalAddItems.apply(this, args);
	};

	log("Omit Author will be pre-ticked for items added in this dialog");
}
