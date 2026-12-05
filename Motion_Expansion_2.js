/*
   This extension was made with DinoBuilder!
   https://dinobuilder.vercel.app/
*/
(async function(Scratch) {
  const variables = {};
  const blocks = [];
  const menus = {};

  if (!Scratch.extensions.unsandboxed) {
    alert("This extension needs to be unsandboxed to run!")
    return
  }

  function doSound(ab, cd, runtime) {
    const audioEngine = runtime.audioEngine;

    const fetchAsArrayBufferWithTimeout = (url) =>
      new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        let timeout = setTimeout(() => {
          xhr.abort();
          reject(new Error("Timed out"));
        }, 5000);
        xhr.onload = () => {
          clearTimeout(timeout);
          if (xhr.status === 200) {
            resolve(xhr.response);
          } else {
            reject(new Error(`HTTP error ${xhr.status} while fetching ${url}`));
          }
        };
        xhr.onerror = () => {
          clearTimeout(timeout);
          reject(new Error(`Failed to request ${url}`));
        };
        xhr.responseType = "arraybuffer";
        xhr.open("GET", url);
        xhr.send();
      });

    const soundPlayerCache = new Map();

    const decodeSoundPlayer = async (url) => {
      const cached = soundPlayerCache.get(url);
      if (cached) {
        if (cached.sound) {
          return cached.sound;
        }
        throw cached.error;
      }

      try {
        const arrayBuffer = await fetchAsArrayBufferWithTimeout(url);
        const soundPlayer = await audioEngine.decodeSoundPlayer({
          data: {
            buffer: arrayBuffer,
          },
        });
        soundPlayerCache.set(url, {
          sound: soundPlayer,
          error: null,
        });
        return soundPlayer;
      } catch (e) {
        soundPlayerCache.set(url, {
          sound: null,
          error: e,
        });
        throw e;
      }
    };

    const playWithAudioEngine = async (url, target) => {
      const soundBank = target.sprite.soundBank;

      let soundPlayer;
      try {
        const originalSoundPlayer = await decodeSoundPlayer(url);
        soundPlayer = originalSoundPlayer.take();
      } catch (e) {
        console.warn(
          "Could not fetch audio; falling back to primitive approach",
          e
        );
        return false;
      }

      soundBank.addSoundPlayer(soundPlayer);
      await soundBank.playSound(target, soundPlayer.id);

      delete soundBank.soundPlayers[soundPlayer.id];
      soundBank.playerTargets.delete(soundPlayer.id);
      soundBank.soundEffects.delete(soundPlayer.id);

      return true;
    };

    const playWithAudioElement = (url, target) =>
      new Promise((resolve, reject) => {
        const mediaElement = new Audio(url);

        mediaElement.volume = target.volume / 100;

        mediaElement.onended = () => {
          resolve();
        };
        mediaElement
          .play()
          .then(() => {
            // Wait for onended
          })
          .catch((err) => {
            reject(err);
          });
      });

    const playSound = async (url, target) => {
      try {
        if (!(await Scratch.canFetch(url))) {
          throw new Error(`Permission to fetch ${url} denied`);
        }

        const success = await playWithAudioEngine(url, target);
        if (!success) {
          return await playWithAudioElement(url, target);
        }
      } catch (e) {
        console.warn(`All attempts to play ${url} failed`, e);
      }
    };

    playSound(ab, cd)
  }

  const ExtForge_Utils = {
    // from https://jwklong.github.io/extforge
    Broadcasts: new function() {
      this.raw_ = {};
      this.register = (name, blocks) => {
        this.raw_[name] = blocks;
      };
      this.execute = async (name) => {
        if (this.raw_[name]) {
          await this.raw_[name]();
        };
      };
    }
  }
  class Extension {
    getInfo() {
      return {
        "id": "motionexpansiontwo",
        "name": "Motion Expansion 2",
        "color1": "#4c97ff",
        "color2": "#4280d7",
        "tbShow": true,
        "blocks": blocks,
        "menus": menus
      }
    }
  }
  menus["XY menu"] = {
    acceptReporters: true,
    items: ["x", "y"]
  }

  blocks.push({
    opcode: `open`,
    blockType: Scratch.BlockType.BUTTON,
    hideFromPalette: (util.target !== undefined ? util.target.isStage : false),
    text: `Open Lazy Multi-lines Javascript`,
  });
  Extension.prototype[`open`] = async (args, util) => {
    variables['code thing'] = Math.floor(Math.random() * (999999 - 100000 + 1) + 100000)
    if ((prompt('Enter the code to unlock JavaScript.' + 'Code: ' + variables['code thing']) === variables['code thing'])) {
      Scratch.open('https://electramod-extensions-gallery.vercel.app/extensions/Aness6040/lazymultilines.js')
    };
  };

  blocks.push({
    blockType: Scratch.BlockType.LABEL,
    hideFromPalette: !(util.target !== undefined ? util.target.isStage : false),
    text: `Stage selected: no motion blocks`,
  });

  blocks.push({
    opcode: `motion1`,
    blockType: Scratch.BlockType.COMMAND,
    hideFromPalette: (util.target !== undefined ? util.target.isStage : false),
    text: `go to x: [X] y: [Y] if [I]`,
    arguments: {
      "X": {
        type: Scratch.ArgumentType.NUMBER,
        defaultValue: 0,
      },
      "Y": {
        type: Scratch.ArgumentType.NUMBER,
        defaultValue: 0,
      },
      "I": {
        type: Scratch.ArgumentType.BOOLEAN,
        defaultValue: false,
      },
    },
    disableMonitor: true
  });
  Extension.prototype[`motion1`] = async (args, util) => {
    if (args["I"]) {
      if (util.target !== undefined) util.target.setXY(args["X"], args["Y"]);
    };
  };

  blocks.push({
    opcode: `motion2`,
    blockType: Scratch.BlockType.COMMAND,
    hideFromPalette: (util.target !== undefined ? util.target.isStage : false),
    text: `point in direction [D] if [I]`,
    arguments: {
      "D": {
        type: Scratch.ArgumentType.ANGLE,
        defaultValue: 90,
      },
      "I": {
        type: Scratch.ArgumentType.BOOLEAN,
        defaultValue: false,
      },
    },
    disableMonitor: true
  });
  Extension.prototype[`motion2`] = async (args, util) => {
    if (args["I"]) {
      if (util.target !== undefined) util.target.setDirection(args["D"]);
    };
  };

  blocks.push({
    opcode: `motion3`,
    blockType: Scratch.BlockType.REPORTER,
    hideFromPalette: (util.target !== undefined ? util.target.isStage : false),
    text: `[X/Y] position`,
    arguments: {
      "X/Y": {
        type: Scratch.ArgumentType.STRING,
        menu: 'XY menu'
      },
    },
    disableMonitor: false
  });
  Extension.prototype[`motion3`] = async (args, util) => {
    if ((args["X/Y"] == 'y')) {
      return (util.target !== undefined ? util.target.y : 0)
    } else {
      return (util.target !== undefined ? util.target.x : 0)
    };
  };

  blocks.push({
    blockType: Scratch.BlockType.LABEL,
    hideFromPalette: !(Scratch.extensions.isPenguinMod),
    text: `Stage Detector (PenguinMod Only)`,
  });

  blocks.push({
    opcode: `stagedetectoragain`,
    blockType: Scratch.BlockType.BOOLEAN,
    hideFromPalette: !(Scratch.extensions.isPenguinMod),
    text: `is current sprite stage?`,
    arguments: {},
    disableMonitor: false
  });
  Extension.prototype[`stagedetectoragain`] = async (args, util) => {
    return (util.target !== undefined ? util.target.isStage : false)
  };

  Scratch.extensions.register(new Extension());
})(Scratch);