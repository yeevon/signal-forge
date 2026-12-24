// react-router-dom needs these, and jsdom (Jest's fake browser) doesn't have them.
import { TextDecoder, TextEncoder } from 'node:util'

Object.assign(globalThis, { TextDecoder, TextEncoder })
