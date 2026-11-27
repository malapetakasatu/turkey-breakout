export class InputController {
  constructor() {
    this.laneChange = 0;
    this.jumpPressed = false;
    this.confirmPressed = false;
    this.turboActive = false;

    this.onKeyDown = this.handleKeyDown.bind(this);
    this.onKeyUp = this.handleKeyUp.bind(this);
    this.onClick = this.handleClick.bind(this);
  }

  attach() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('pointerdown', this.onClick);
  }

  detach() {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('pointerdown', this.onClick);
  }

  handleKeyDown(e) {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
      this.laneChange = -1;
      e.preventDefault();
    } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
      this.laneChange = 1;
      e.preventDefault();
    } else if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
      this.jumpPressed = true;
      this.confirmPressed = true;
      e.preventDefault();
    } else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
      this.turboActive = true;
      e.preventDefault();
    } else if (e.code === 'Enter' || e.code === 'KeyR') {
      this.confirmPressed = true;
      e.preventDefault();
    }
  }

  handleKeyUp(e) {
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
      this.turboActive = false;
    }
  }

  handleClick() {
    this.confirmPressed = true;
  }

  consumeLaneChange() {
    const change = this.laneChange;
    this.laneChange = 0;
    return change;
  }

  consumeJump() {
    const jump = this.jumpPressed;
    this.jumpPressed = false;
    return jump;
  }

  consumeConfirm() {
    const confirm = this.confirmPressed;
    this.confirmPressed = false;
    return confirm;
  }

  isTurboActive() {
    return this.turboActive;
  }
}
