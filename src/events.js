// Server events for integrations, such as the Home Assistant app.
// 'screen' fires every time a Kindle asks for its screensaver image: { battery, charging, at }.
import { EventEmitter } from 'node:events';

export const events = new EventEmitter();
