export class InputHandler {
  constructor(canvas) {
    this.keys = new Set();
    this.jumpPressed = false;
    this.dashPressed = false;
    this.restartPressed = false;
    this.clicked = false;
    this.pointer = { x: 0, y: 0, isDown: false };
    this.canvas = canvas;

    window.addEventListener('keydown', (e) => {
      this.keys.add(e.code);
      if (['Space', 'ArrowUp', 'KeyW'].includes(e.code)) {
        this.jumpPressed = true;
      }
      if (['ShiftLeft', 'ShiftRight', 'KeyE', 'KeyD'].includes(e.code)) {
        this.dashPressed = true;
      }
      if (e.code === 'KeyR') {
        this.restartPressed = true;
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    const updatePointerPos = (clientX, clientY) => {
      if (!this.canvas) return;
      const rect = this.canvas.getBoundingClientRect();
      const scaleX = this.canvas.width / rect.width;
      const scaleY = this.canvas.height / rect.height;
      this.pointer.x = (clientX - rect.left) * scaleX;
      this.pointer.y = (clientY - rect.top) * scaleY;
    };

    window.addEventListener('mousedown', (e) => {
      this.pointer.isDown = true;
      this.clicked = true;
      this.jumpPressed = true;
      updatePointerPos(e.clientX, e.clientY);
    });

    window.addEventListener('mouseup', () => {
      this.pointer.isDown = false;
    });

    window.addEventListener('mousemove', (e) => {
      updatePointerPos(e.clientX, e.clientY);
    });

    window.addEventListener('touchstart', (e) => {
      this.pointer.isDown = true;
      this.clicked = true;
      this.jumpPressed = true;
      if (e.touches.length > 0) {
        updatePointerPos(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: false });

    window.addEventListener('touchend', () => {
      this.pointer.isDown = false;
    });

    window.addEventListener('touchmove', (e) => {
      if (e.touches.length > 0) {
        updatePointerPos(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: false });
  }

  isDown(code) {
    if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
      return this.keys.has('Space') || this.keys.has('ArrowUp') || this.keys.has('KeyW') || (this.pointer.isDown && this.pointer.y < 450);
    }
    if (code === 'ArrowRight' || code === 'KeyD') {
      return this.keys.has('ArrowRight') || this.keys.has('KeyD') || (this.pointer.isDown && this.pointer.x > 640);
    }
    if (code === 'ArrowLeft' || code === 'KeyA') {
      return this.keys.has('ArrowLeft') || this.keys.has('KeyA') || (this.pointer.isDown && this.pointer.x <= 640 && this.pointer.y > 450);
    }
    return this.keys.has(code);
  }

  consumeJump() {
    const val = this.jumpPressed;
    this.jumpPressed = false;
    return val;
  }

  consumeDash() {
    const val = this.dashPressed;
    this.dashPressed = false;
    return val;
  }

  consumeRestart() {
    const val = this.restartPressed;
    this.restartPressed = false;
    return val;
  }

  consumeClick() {
    const val = this.clicked;
    this.clicked = false;
    return val;
  }
}
