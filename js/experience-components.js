/**
 * Reusable Experience Card, Experience Details Page & Video Gallery Components
 */
(function () {
  "use strict";

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /**
   * Accepts either a raw Google Drive file ID or a full Drive sharing/view/preview URL.
   */
  function parseDriveFileId(input) {
    if (!input) return "";
    const trimmed = String(input).trim();
    const matchPath = trimmed.match(/\/d\/([a-zA-Z0-9_-]{10,})/);
    if (matchPath) return matchPath[1];
    const matchParam = trimmed.match(/[?&]id=([a-zA-Z0-9_-]{10,})/);
    if (matchParam) return matchParam[1];
    return trimmed;
  }

  function getDrivePreviewUrl(video) {
    const id = parseDriveFileId(video.id || video.url);
    return id
      ? "https://drive.google.com/file/d/" + encodeURIComponent(id) + "/preview"
      : "";
  }

  function getDriveViewUrl(video) {
    const id = parseDriveFileId(video.id || video.url);
    return id
      ? "https://drive.google.com/file/d/" + encodeURIComponent(id) + "/view?usp=sharing"
      : "";
  }

  function getDriveThumbnailUrl(video) {
    if (video.thumbnail) return video.thumbnail;
    const id = parseDriveFileId(video.id || video.url);
    return id
      ? "https://drive.google.com/thumbnail?id=" + encodeURIComponent(id) + "&sz=w640"
      : "";
  }

  /**
   * Renders the simple, clickable Experience card on index.html
   */
  function renderExperienceGrid(containerId) {
    const container = document.getElementById(containerId);
    const list = window.EXPERIENCE_CONFIG || [];
    if (!container || list.length === 0) return;

    container.innerHTML = "";
    list.forEach(function (exp) {
      const card = document.createElement("a");
      card.className = "experience-card";
      card.href =
        exp.pageUrl || "experience.html?company=" + encodeURIComponent(exp.slug);
      card.setAttribute(
        "aria-label",
        "View Experience at " + exp.company + " — " + exp.designation
      );

      const durationHtml = exp.duration
        ? '<div class="experience-duration"><i class="far fa-calendar-alt"></i><span>' +
          escapeHtml(exp.duration) +
          "</span></div>"
        : "";

      card.innerHTML =
        '<div class="experience-logo-box">' +
        '<img src="' +
        escapeHtml(exp.logo) +
        '" alt="' +
        escapeHtml(exp.logoAlt || exp.company + " logo") +
        '" loading="lazy">' +
        "</div>" +
        '<div class="experience-card-body">' +
        '<h3 class="experience-company">' +
        escapeHtml(exp.company) +
        "</h3>" +
        '<p class="experience-role">' +
        escapeHtml(exp.designation) +
        "</p>" +
        durationHtml +
        '<span class="experience-card-cta">' +
        '<span>View Experience</span><i class="fas fa-arrow-right"></i>' +
        "</span>" +
        "</div>";

      container.appendChild(card);
    });
  }

  /**
   * Reusable fullscreen-capable Video Lightbox for Google Drive videos
   */
  function createReelLightbox(videos) {
    let currentIndex = 0;

    const modal = document.createElement("div");
    modal.className = "reel-lightbox";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-label", "Video showcase player");

    modal.innerHTML =
      '<div class="reel-lightbox-topbar">' +
      '<div class="reel-lightbox-counter" id="reelCounter">01 / 01</div>' +
      '<div class="reel-lightbox-controls">' +
      '<button type="button" class="reel-icon-btn" id="reelFullscreenBtn" title="Fullscreen">' +
      '<i class="fas fa-expand"></i><span class="reel-icon-label">Fullscreen</span>' +
      "</button>" +
      '<a class="reel-icon-btn" id="reelDriveLink" target="_blank" rel="noopener noreferrer" title="Open in Google Drive">' +
      '<i class="fas fa-arrow-up-right-from-square"></i><span class="reel-icon-label">Drive</span>' +
      "</a>" +
      '<button type="button" class="reel-icon-btn reel-icon-btn--close" id="reelCloseBtn" aria-label="Close video player">&times;</button>' +
      "</div>" +
      "</div>" +
      '<div class="reel-stage-row">' +
      '<button type="button" class="reel-nav-btn reel-nav-btn--prev" id="reelPrevBtn" aria-label="Previous video">' +
      '<i class="fas fa-chevron-left"></i>' +
      "</button>" +
      '<div class="reel-player-shell" id="reelPlayerShell">' +
      '<div class="reel-player-loader"><i class="fas fa-spinner fa-spin fa-lg"></i><span>Loading video...</span></div>' +
      '<div id="reelIframeMount" style="position:relative;z-index:1;width:100%;height:100%;"></div>' +
      "</div>" +
      '<button type="button" class="reel-nav-btn reel-nav-btn--next" id="reelNextBtn" aria-label="Next video">' +
      '<i class="fas fa-chevron-right"></i>' +
      "</button>" +
      "</div>" +
      '<div class="reel-lightbox-caption" id="reelCaption"></div>';

    document.body.appendChild(modal);

    const counterEl = modal.querySelector("#reelCounter");
    const mountEl = modal.querySelector("#reelIframeMount");
    const driveLinkEl = modal.querySelector("#reelDriveLink");
    const captionEl = modal.querySelector("#reelCaption");
    const playerShell = modal.querySelector("#reelPlayerShell");
    const closeBtn = modal.querySelector("#reelCloseBtn");
    const prevBtn = modal.querySelector("#reelPrevBtn");
    const nextBtn = modal.querySelector("#reelNextBtn");
    const fsBtn = modal.querySelector("#reelFullscreenBtn");

    function pad(num) {
      return num < 10 ? "0" + num : String(num);
    }

    function loadVideo(index) {
      if (!videos.length) return;
      currentIndex = (index + videos.length) % videos.length;
      const video = videos[currentIndex];
      const previewUrl = getDrivePreviewUrl(video);
      const viewUrl = getDriveViewUrl(video);

      counterEl.textContent = pad(currentIndex + 1) + " / " + pad(videos.length);
      driveLinkEl.href = viewUrl;

      mountEl.innerHTML =
        '<iframe src="' +
        escapeHtml(previewUrl) +
        '" title="' +
        escapeHtml(video.title || "Showcase video " + pad(currentIndex + 1)) +
        '" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen loading="eager"></iframe>';

      let captionHtml = "";
      if (video.title) captionHtml += "<h4>" + escapeHtml(video.title) + "</h4>";
      if (video.description) captionHtml += "<p>" + escapeHtml(video.description) + "</p>";
      captionEl.innerHTML = captionHtml;
      captionEl.style.display = captionHtml ? "block" : "none";
    }

    function open(index) {
      loadVideo(index);
      modal.classList.add("open");
      document.body.style.overflow = "hidden";
      closeBtn.focus();
    }

    function close() {
      modal.classList.remove("open");
      mountEl.innerHTML = "";
      document.body.style.overflow = "";
      if (document.fullscreenElement === playerShell && document.exitFullscreen) {
        document.exitFullscreen().catch(function () {});
      }
    }

    function requestFullscreen() {
      if (!playerShell) return;
      if (document.fullscreenElement) {
        if (document.exitFullscreen) document.exitFullscreen().catch(function () {});
      } else if (playerShell.requestFullscreen) {
        playerShell.requestFullscreen().catch(function () {});
      } else if (playerShell.webkitRequestFullscreen) {
        playerShell.webkitRequestFullscreen();
      }
    }

    closeBtn.addEventListener("click", close);
    prevBtn.addEventListener("click", function () {
      loadVideo(currentIndex - 1);
    });
    nextBtn.addEventListener("click", function () {
      loadVideo(currentIndex + 1);
    });
    fsBtn.addEventListener("click", requestFullscreen);

    if (videos.length <= 1) {
      prevBtn.style.display = "none";
      nextBtn.style.display = "none";
    }

    modal.addEventListener("click", function (e) {
      if (e.target === modal || e.target.classList.contains("reel-stage-row")) {
        close();
      }
    });

    document.addEventListener("keydown", function (e) {
      if (!modal.classList.contains("open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") loadVideo(currentIndex + 1);
      if (e.key === "ArrowLeft") loadVideo(currentIndex - 1);
    });

    return { open: open, close: close };
  }

  /**
   * Renders the cinematic lazy-loaded vertical video gallery
   */
  function renderVideoGallery(containerId, videos, driveFolderUrl) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const validVideos = (videos || []).filter(function (v) {
      return Boolean(parseDriveFileId(v.id || v.url));
    });

    if (validVideos.length === 0) {
      container.innerHTML =
        '<div class="showcase-empty">' +
        "<p>No videos have been added to the configuration yet.</p>" +
        (driveFolderUrl
          ? '<a class="gradient-btn" style="margin-top:18px;" href="' +
            escapeHtml(driveFolderUrl) +
            '" target="_blank" rel="noopener noreferrer">Open Google Drive Folder</a>'
          : "") +
        "</div>";
      return;
    }

    const lightbox = createReelLightbox(validVideos);
    container.innerHTML = "";

    validVideos.forEach(function (video, idx) {
      const displayIndex = idx + 1 < 10 ? "0" + (idx + 1) : String(idx + 1);
      const id = parseDriveFileId(video.id || video.url);
      const thumbSrc = getDriveThumbnailUrl(video);
      const fallbackThumb =
        "https://drive.google.com/thumbnail?id=" + encodeURIComponent(id) + "&sz=w640";

      const card = document.createElement("button");
      card.type = "button";
      card.className = "showcase-card";
      card.setAttribute(
        "aria-label",
        video.title ? "Play " + video.title : "Play video " + displayIndex
      );

      let bottomContent = "";
      if (video.title) {
        bottomContent +=
          '<span class="showcase-card-title">' + escapeHtml(video.title) + "</span>";
      }
      if (video.description) {
        bottomContent +=
          '<span class="showcase-card-desc">' + escapeHtml(video.description) + "</span>";
      }
      bottomContent +=
        '<span class="showcase-card-hint"><i class="fas fa-play"></i> Play Video</span>';

      card.innerHTML =
        '<div class="showcase-thumb-wrap' +
        (video.darkFrame ? " is-dark-frame" : "") +
        '">' +
        '<img src="' +
        escapeHtml(thumbSrc) +
        '" alt="' +
        escapeHtml(video.title || "Prestige Metro Properties video " + displayIndex) +
        '" loading="lazy" decoding="async" data-fallback="' +
        escapeHtml(fallbackThumb) +
        '">' +
        '<div class="showcase-vignette"></div>' +
        '<span class="showcase-index">' +
        displayIndex +
        "</span>" +
        '<span class="showcase-play-btn" aria-hidden="true"><i class="fas fa-play"></i></span>' +
        '<div class="showcase-card-bottom">' +
        bottomContent +
        "</div>" +
        "</div>";

      const img = card.querySelector("img");
      if (img) {
        img.addEventListener("error", function () {
          const fb = img.getAttribute("data-fallback");
          if (fb && img.src !== fb) {
            img.src = fb;
          } else {
            img.style.display = "none";
          }
        });
      }

      card.addEventListener("click", function () {
        lightbox.open(idx);
      });

      container.appendChild(card);
    });
  }

  /**
   * Hydrates the streamlined experience.html page from EXPERIENCE_CONFIG
   */
  function initExperienceDetailPage() {
    const root = document.getElementById("experienceDetailRoot");
    if (!root) return;

    const list = window.EXPERIENCE_CONFIG || [];
    const params = new URLSearchParams(window.location.search);
    const slug = params.get("company");
    const exp =
      list.find(function (item) {
        return item.slug === slug;
      }) || list[0];

    if (!exp) return;

    document.title = exp.company + " — " + exp.designation + " | Ganesh K";

    const logoEl = document.getElementById("expLogo");
    if (logoEl) {
      logoEl.src = exp.logo;
      logoEl.alt = exp.logoAlt || exp.company + " logo";
    }

    const companyEl = document.getElementById("expCompany");
    if (companyEl) companyEl.textContent = exp.company;

    const roleEl = document.getElementById("expRole");
    if (roleEl) roleEl.textContent = exp.designation;

    const durationEl = document.getElementById("expDuration");
    if (durationEl) {
      if (exp.duration) {
        durationEl.innerHTML =
          '<i class="far fa-calendar-alt"></i><span>' + escapeHtml(exp.duration) + "</span>";
        durationEl.style.display = "inline-flex";
      } else {
        durationEl.style.display = "none";
      }
    }

    const folderLink = document.getElementById("expDriveFolderBtn");
    if (folderLink && exp.driveFolderUrl) {
      folderLink.href = exp.driveFolderUrl;
    } else if (folderLink) {
      folderLink.style.display = "none";
    }

    renderVideoGallery("expVideoGalleryGrid", exp.videos, exp.driveFolderUrl);
  }

  window.PortfolioExperience = {
    parseDriveFileId: parseDriveFileId,
    renderExperienceGrid: renderExperienceGrid,
    renderVideoGallery: renderVideoGallery,
    initExperienceDetailPage: initExperienceDetailPage
  };
})();
