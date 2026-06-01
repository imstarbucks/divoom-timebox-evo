import { EventEmitter } from 'events';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const btModule = require('bluetooth-serial-port');

type BtDevice = { address: string; name: string };

class BluetoothManager extends EventEmitter {
  private serial = new btModule.BluetoothSerialPort();
  private _connected = false;
  private _address: string | null = null;
  private _animAbortCtrl: AbortController | null = null;

  get isConnected() { return this._connected; }
  get connectedAddress() { return this._address; }

  scan(timeoutMs = 10000): Promise<BtDevice[]> {
    return new Promise((resolve) => {
      const devices: BtDevice[] = [];
      this.serial.removeAllListeners('found');
      this.serial.removeAllListeners('finished');
      this.serial.on('found', (address: string, name: string) => {
        devices.push({ address, name });
      });
      this.serial.on('finished', () => resolve(devices));
      setTimeout(() => resolve(devices), timeoutMs);
      this.serial.inquire();
    });
  }

  connect(address: string): Promise<void> {
    return new Promise((resolve, reject) => {
      this.serial.findSerialPortChannel(
        address,
        (channel: number) => {
          this.serial.connect(
            address,
            channel,
            () => {
              this._connected = true;
              this._address = address;
              this.serial.on('closed', () => {
                this._connected = false;
                this._address = null;
                this.emit('disconnected');
              });
              resolve();
            },
            (err: Error) => reject(err),
          );
        },
        (err: Error) => reject(err),
      );
    });
  }

  disconnect(): void {
    this._animAbortCtrl?.abort();
    if (this._connected) {
      this.serial.close();
      this._connected = false;
      this._address = null;
    }
  }

  write(buffers: Buffer | Buffer[]): Promise<void> {
    const arr = Array.isArray(buffers) ? buffers : [buffers];
    return new Promise((resolve, reject) => {
      if (arr.length === 0) { resolve(); return; }
      let remaining = arr.length;
      for (const buf of arr) {
        this.serial.write(buf, (err: Error | null) => {
          if (err) { reject(err); return; }
          if (--remaining === 0) resolve();
        });
      }
    });
  }

  // Sends header buffers then streams animation frames at given fps.
  // Aborts any previously running animation.
  async sendAnimation(
    header: Buffer[],
    nextFrame: () => Buffer | Buffer[],
    frameCount: number,
    fps = 30,
  ): Promise<void> {
    this._animAbortCtrl?.abort();
    const ctrl = new AbortController();
    this._animAbortCtrl = ctrl;

    await this.write(header);

    const delayMs = Math.round(1000 / fps);
    for (let i = 0; i < frameCount; i++) {
      if (ctrl.signal.aborted) break;
      await this.write(nextFrame());
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }
}

export const bluetooth = new BluetoothManager();
