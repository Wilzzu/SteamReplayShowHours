javascript: (function () {
	const year = window.location.href.split("/").pop().slice(0, 4);
	const data = JSON.parse(
		application_config.dataset[
			`yearinreview_${JSON.parse(application_config.dataset.userinfo).accountid}_${year}`
		],
	).playtime_stats;

	const processedTitle = new WeakSet();
	const processedMostPlayed = new WeakSet();
	const processedOtherGames = new WeakSet();

	function updateTitle() {
		const element = document.querySelector(".jKX9urC1MxY-");
		if (element && !processedTitle.has(element)) {
			processedTitle.add(element);
			element.innerHTML =
				"You spent " +
				Math.round(data.total_stats.total_playtime_seconds / 3600) +
				" hours playing games this year!<br/><br/>" +
				element.innerHTML;
		}
	}

	function updateMostPlayed() {
		document.querySelectorAll(".ojW6P77M2CU-").forEach((e) => {
			if (processedMostPlayed.has(e)) return;
			processedMostPlayed.add(e);

			const appID = getAppID(e, ".GAtCzNnRjO8-");
			addHoursPlayed(e, ".WQbJEJwrh6A-", appID);
		});
	}

	function updateOtherGames() {
		document.querySelectorAll(".ZUs2MlmX1nw-").forEach((e) => {
			if (processedOtherGames.has(e)) return;
			processedOtherGames.add(e);

			const appID = getAppID(e, ".ulgSRWu9qlw-", true);
			addHoursPlayed(e, ".XGhwjejL9wI-", appID);
		});
	}

	function addHoursPlayed(el, classname, id) {
		if (!id || id.includes("url")) return;
		const mainDiv = el.querySelector(classname);
		const statDiv = mainDiv.childNodes[0].cloneNode(true);
		if (mainDiv.querySelector(".SRTHstats")) mainDiv.querySelector(".SRTHstats").remove();

		let hours = "?";
		if (data.games.find((game) => game.appid == id)) {
			hours = Math.round(
				data.games.find((game) => game.appid == id).stats.total_playtime_seconds / 3600,
			);
		} else if (data.game_summary.find((game) => game.appid == id)) {
			hours = Math.round(
				(data.total_stats.total_playtime_seconds *
					(data.game_summary.find((game) => game.appid == id).total_playtime_percentagex100 /
						100 /
						100)) /
					60 /
					60,
			);

			if (hours < 1) hours = "<1";
		}

		statDiv.childNodes[0].innerHTML = hours;
		statDiv.childNodes[1].innerHTML = "Hours Played";
		statDiv.classList.add("SRTHstats");
		mainDiv.append(statDiv);
	}

	function getAppID(el, classname, link = false) {
		const bgCard = el.querySelector(classname);
		if (!bgCard) return;
		if (link) return bgCard.childNodes[1].href.split("/").pop();
		return bgCard.style.backgroundImage.split("apps/").pop().split("/")[0];
	}

	function observeElements(callback) {
		callback();

		const observer = new MutationObserver((mutations) => {
			let shouldRun = false;
			for (const mutation of mutations) {
				if (mutation.addedNodes.length > 0) {
					shouldRun = true;
					break;
				}
			}
			if (shouldRun) callback();
		});

		observer.observe(document.body, { childList: true, subtree: true });
	}

	document.addEventListener("click", (event) => {
		if (!event.target.closest(".-WD8g17w7iA-")) return;
		requestAnimationFrame(() => {
			document.querySelectorAll(".ZUs2MlmX1nw-").forEach((slide) => {
				const appID = getAppID(slide, ".ulgSRWu9qlw-", true);
				addHoursPlayed(slide, ".XGhwjejL9wI-", appID);
			});
		});
	});

	observeElements(updateTitle);
	observeElements(updateMostPlayed);
	observeElements(updateOtherGames);
})();
