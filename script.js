fetch('data.json')
  .then(response => response.json())
  .then(data => {
    const player = document.getElementById('video-player');
    const skipBtn = document.getElementById('skip-btn');
    const status = document.getElementById('status');
    const title = document.getElementById('video-title');
    const promoLink = document.getElementById('promo-link');

    const progressBar = document.getElementById('progress-bar');
    const progressFill = document.getElementById('progress-fill');
    const progressTooltip = document.getElementById('progress-tooltip');

    const leftAdContainer = document.getElementById('left-ad');
    const leftAdVideo = document.getElementById('left-ad-video');
    const leftAdCaption = document.getElementById('left-ad-caption');
    const closeLeftAdBtn = document.getElementById('close-ad-btn');

    const rightAdContainer = document.getElementById('right-ad');
    const rightAdImage = document.getElementById('right-ad-img');
    const rightAdCaption = document.getElementById('right-ad-caption');
    const closeRightAdBtn = document.getElementById('close-right-ad-btn');

    // === Left Ad Setup ===
    leftAdVideo.src = data.leftAd.video;
    leftAdCaption.textContent = data.leftAd.caption;

    leftAdContainer.onclick = () => {
      window.open("https://your-left-ad-link.com", '_blank');
    };

    closeLeftAdBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      leftAdContainer.style.display = 'none';
    });

    // === Right Ad Rotation ===
    let currentRightAd = 0;
    const rotateRightAd = () => {
      const ad = data.rightAdRotation[currentRightAd];
      rightAdImage.src = ad.img;
      rightAdCaption.textContent = ad.caption || '';
      rightAdContainer.onclick = () => window.open(ad.url, '_blank');
      currentRightAd = (currentRightAd + 1) % data.rightAdRotation.length;
    };

    rotateRightAd();
    setInterval(rotateRightAd, 10000);

    closeRightAdBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      rightAdContainer.style.display = 'none';
    });

    // === Video Ad ===
    title.textContent = data.ad.title;
    player.src = data.ad.url;
    player.autoplay = true;
    player.muted = true;
    status.textContent = 'Ad: ' + data.ad.title;

    let adDuration = 10;
    let skipTime = 5;
    let adSkipped = false;

    const skipTimer = setTimeout(() => {
      skipBtn.style.display = 'block';
    }, skipTime * 1000);

    skipBtn.addEventListener('click', () => {
      adSkipped = true;
      playMainVideo();
    });

    const adProgressInterval = setInterval(() => {
      if (adSkipped || player.currentTime >= adDuration) {
        clearInterval(adProgressInterval);
        progressBar.style.display = 'none';
        return;
      }
      progressBar.style.display = 'block';
      const percent = (player.currentTime / adDuration) * 100;
      progressFill.style.width = percent + '%';
      const timeLeft = Math.ceil(adDuration - player.currentTime);
      progressTooltip.textContent = `${timeLeft}s left`;
    }, 200);

    // === Ensure Main Video Plays After Ad Automatically ===
    player.addEventListener('timeupdate', () => {
      if (!adSkipped && player.currentTime >= adDuration) {
        adSkipped = true;
        playMainVideo();
      }
    });

    player.addEventListener('ended', () => {
      if (!adSkipped) {
        adSkipped = true;
        playMainVideo();
      }
    });

    function playMainVideo() {
      clearTimeout(skipTimer);
      clearInterval(adProgressInterval);
      skipBtn.style.display = 'none';
      progressBar.style.display = 'none';

      title.textContent = data.main.title;
      player.src = data.main.url;
      player.controls = true;
      player.muted = false;

      player.load(); // Ensure new video is loaded
      player.addEventListener('canplay', () => {
        player.play().catch(err => console.error('Autoplay failed:', err));
      });

      status.textContent = 'Now Playing: ' + data.main.title;

      const promoShowTime = 3;   // show after 3 seconds
      const promoDuration = 2;   // display for 2 seconds

      const promoInterval = setInterval(() => {
        const current = player.currentTime;
        if (current >= promoShowTime && current < promoShowTime + promoDuration) {
          promoLink.style.display = 'block';
          progressBar.style.display = 'block';

          const elapsed = current - promoShowTime;
          const percent = (elapsed / promoDuration) * 100;
          progressFill.style.width = percent + '%';
          const timeLeft = Math.ceil(promoDuration - elapsed);
          progressTooltip.textContent = `${timeLeft}s left`;
        } else {
          promoLink.style.display = 'none';
          progressBar.style.display = 'none';
        }

        if (current >= promoShowTime + promoDuration) {
          clearInterval(promoInterval);
          status.textContent = 'Just click it!';
        }
      }, 200);
    }
  })
  .catch(err => {
    console.error('Failed to load data.json:', err);
    document.getElementById('status').textContent = 'Failed to load video/ad data.';
  });