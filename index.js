javascript: (function () {
	let data = null;
	const processedTitle = new WeakSet();
	const processedMostPlayed = new WeakSet();
	const processedOtherGames = new WeakSet();

	function updateTitle() {
		const element = document.querySelector(".-mKNEpPKN5M-");
		if (element && !processedTitle.has(element)) {
			processedTitle.add(element);
			element.innerHTML =
				"Total of " +
				Math.round(data.total_stats.total_playtime_seconds / 3600) +
				" hours played this year!<br/><br/>" +
				element.innerHTML;
		}
	}

	function updateMostPlayed() {
		document.querySelectorAll(".GpDG6R64Drw-").forEach((e) => {
			if (processedMostPlayed.has(e)) return;
			processedMostPlayed.add(e);

			const appID = getAppID(e, ".qBIPfXZq5zo-");
			addHoursPlayed(e, "._8b56Bnzbp5o-", appID);
		});
	}

	function updateOtherGames() {
		document.querySelectorAll(".Z1Za8Gjt9Go-").forEach((e) => {
			if (processedOtherGames.has(e)) return;
			processedOtherGames.add(e);

			const appID = getAppID(e, "._91C5nsSTRxk-", true);
			addHoursPlayed(e, ".-Krssu9R4-I-", appID);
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
		} else {
			const game = data.game_summary.find((game) => game.appid == id || game.parent_appid == id);
			if (game) {
				hours = Math.round(
					(data.total_stats.total_playtime_seconds *
						(game.total_playtime_percentagex100 / 100 / 100)) /
						60 /
						60,
				);

				if (hours < 1) hours = "<1";
			}
		}

		statDiv.childNodes[0].innerHTML = hours;
		statDiv.childNodes[1].innerHTML = "Hours Played";
		statDiv.classList.add("SRTHstats");
		mainDiv.append(statDiv);
	}

	function getAppID(el, classname, link = false) {
		const bgCard = el.querySelector(classname);
		if (!bgCard) return;
		if (link) {
			return (
				bgCard.childNodes[0].href.split("/app/")[1]?.split("/")[0] ||
				bgCard.childNodes[1].href.split("/").pop()
			);
		}
		return bgCard.style.backgroundImage.split("apps/").pop().split("/")[0];
	}

	function getData() {
		const element = document.querySelector(".GpDG6R64Drw-, .-mKNEpPKN5M-");
		if (!element) return null;

		const reactKey = Object.keys(element).find((key) => key.startsWith("__reactFiber$"));
		if (!reactKey) return null;

		let node = element[reactKey];
		while (node) {
			const props = node.memoizedProps;
			const replay = props?.userYearInReview ?? props?.children?.[1]?.props?.userYearInReview;
			const data = replay?.m_allStats?.playtime_stats;

			if (data) return data;
			node = node.return;
		}

		return null;
	}

	function observeElements(callback) {
		function run() {
			if (!data) data = getData();
			if (data) callback();
		}

		run();

		const observer = new MutationObserver((mutations) => {
			let shouldRun = false;
			for (const mutation of mutations) {
				if (mutation.addedNodes.length > 0) {
					shouldRun = true;
					break;
				}
			}
			if (shouldRun) run();
		});

		observer.observe(document.body, { childList: true, subtree: true });
	}

	document.addEventListener("click", (event) => {
		if (!data || !event.target.closest("._5-Q-ICOrQkc-")) return;
		requestAnimationFrame(() => {
			document.querySelectorAll(".Z1Za8Gjt9Go-").forEach((slide) => {
				const appID = getAppID(slide, "._91C5nsSTRxk-", true);
				addHoursPlayed(slide, ".-Krssu9R4-I-", appID);
			});
		});
	});

	observeElements(updateTitle);
	observeElements(updateMostPlayed);
	observeElements(updateOtherGames);
})();
