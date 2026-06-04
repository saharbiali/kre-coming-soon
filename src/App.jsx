import { useEffect, useRef, useState } from 'react';

const contactEmail = 'contact@k-re.ma';
const headline = 'NEW SIGNAL FOUND';

function getTimestamp() {
  return new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(new Date());
}

export default function App() {
  const [logoMissing, setLogoMissing] = useState(false);
  const [timestamp, setTimestamp] = useState(getTimestamp);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const audioRef = useRef(null);

  useEffect(() => {
    const clock = window.setInterval(() => setTimestamp(getTimestamp()), 1000);

    return () => {
      window.clearInterval(clock);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.stop();
        audioRef.current = null;
      }
    };
  }, []);

  function handlePointerMove(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--cursor-x', `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty('--cursor-y', `${event.clientY - rect.top}px`);
  }

  function toggleAudio() {
    if (audioRef.current) {
      audioRef.current.stop();
      audioRef.current = null;
      setAudioEnabled(false);
      return;
    }

    const audio = createVhsNoise();
    audio.start();
    audioRef.current = audio;
    setAudioEnabled(true);
  }

  return (
    <main className="transmission" onPointerMove={handlePointerMove}>
      <div className="crt-bend" />
      <div className="static-field" />
      <div className="tracking tracking-one" />
      <div className="tracking tracking-two" />
      <div className="tracking tracking-three" />
      <div className="glitch-bar bar-one" />
      <div className="glitch-bar bar-two" />
      <div className="glitch-bar bar-three" />
      <div className="white-flash" />
      <div className="tape-scratches" />
      <div className="cursor-disturbance" />

      <section className="screen" aria-label="K-RE coming soon transmission">
        <div className="hud hud-top-left">
          <span className="rec-dot" />
          REC
        </div>
        <div className="hud hud-top-right">PLAY SP&nbsp;&nbsp;{timestamp}</div>
        <div className="hud hud-bottom-left">
          CAM 04 / CASABLANCA 33.5731N 7.5898W
        </div>
        <div className="hud hud-bottom-right">TRACKING -02 // CH 13</div>

        <div className="corner corner-tl" />
        <div className="corner corner-tr" />
        <div className="corner corner-bl" />
        <div className="corner corner-br" />

        <button
          className={audioEnabled ? 'audio-toggle is-on' : 'audio-toggle'}
          type="button"
          onClick={toggleAudio}
          aria-pressed={audioEnabled}
        >
          {audioEnabled ? 'AUDIO ON' : 'AUDIO OFF'}
        </button>

        <header className="logo-wrap">
          <div className="logo-frame" data-label="K-RE">
            <img
              className={logoMissing ? 'logo is-hidden' : 'logo'}
              src="/logo-kre.png"
              alt="K-RE"
              onError={() => setLogoMissing(true)}
            />
            {logoMissing && <span className="logo-fallback">K-RE</span>}
          </div>
        </header>

        <div className="hero">
          <h1 className="headline" data-text={headline}>
            <span>{headline}</span>
          </h1>
          <p className="subtitle">
            A creative music label and studio based in Casablanca.
          </p>

          <div className="loading-unit" aria-hidden="true">
            <div className="loading-label">
              <span>BUFFERING SIGNAL</span>
              <span>67%</span>
            </div>
            <div className="loading-bar">
              <span />
            </div>
          </div>

          <a className="email" href={`mailto:${contactEmail}`} data-text={contactEmail}>
            {contactEmail}
          </a>
        </div>

        <footer>&copy; 2026 K-RE. ALL RIGHTS RESERVED.</footer>
      </section>
    </main>
  );
}

function createVhsNoise() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  const context = new AudioContext();
  const master = context.createGain();
  const hissGain = context.createGain();
  const humGain = context.createGain();
  const filter = context.createBiquadFilter();
  const hum = context.createOscillator();
  const bufferSize = context.sampleRate * 2;
  const noiseBuffer = context.createBuffer(1, bufferSize, context.sampleRate);
  const data = noiseBuffer.getChannelData(0);

  for (let index = 0; index < bufferSize; index += 1) {
    data[index] = Math.random() * 2 - 1;
  }

  const hiss = context.createBufferSource();
  hiss.buffer = noiseBuffer;
  hiss.loop = true;

  filter.type = 'bandpass';
  filter.frequency.value = 1850;
  filter.Q.value = 0.55;

  master.gain.value = 0.035;
  hissGain.gain.value = 0.16;
  humGain.gain.value = 0.035;
  hum.type = 'sawtooth';
  hum.frequency.value = 59.8;

  hiss.connect(filter);
  filter.connect(hissGain);
  hissGain.connect(master);
  hum.connect(humGain);
  humGain.connect(master);
  master.connect(context.destination);

  const clickTimer = window.setInterval(() => {
    const click = context.createOscillator();
    const clickGain = context.createGain();
    click.type = 'square';
    click.frequency.value = 120 + Math.random() * 1700;
    clickGain.gain.setValueAtTime(0.0001, context.currentTime);
    clickGain.gain.exponentialRampToValueAtTime(0.035, context.currentTime + 0.006);
    clickGain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.045);
    click.connect(clickGain);
    clickGain.connect(master);
    click.start();
    click.stop(context.currentTime + 0.05);
  }, 1900 + Math.random() * 900);

  return {
    start() {
      if (context.state === 'suspended') {
        context.resume();
      }
      hiss.start();
      hum.start();
    },
    stop() {
      window.clearInterval(clickTimer);
      hiss.stop();
      hum.stop();
      context.close();
    },
  };
}
