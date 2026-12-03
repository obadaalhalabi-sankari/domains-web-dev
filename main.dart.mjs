// Compiles a dart2wasm-generated main module from `source` which can then
// be instantiated via the `instantiate` method.
//
// `source` needs to be a `Response` object (or promise thereof) e.g. created
// via the `fetch()` JS API.
export async function compileStreaming(source) {
  const builtins = {builtins: ['js-string'], importedStringConstants: ''};
  return new CompiledApp(
      await _compileStreaming(source, builtins), builtins);
}

// Compiles a dart2wasm-generated wasm module from `bytes` which is then
// instantiable via the `instantiate` method.
export async function compile(bytes) {
  const builtins = {builtins: ['js-string'], importedStringConstants: ''};
  return new CompiledApp(await WebAssembly.compile(bytes, builtins), builtins);
}

let _isCompileStreamingSupported;
async function _compileStreaming(source, builtins) {
  _isCompileStreamingSupported ??= WebAssembly.compileStreaming(
    new Response(
      new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,2,23,1,14,119,97,115,109,58,106,115,45,115,116,114,105,110,103,4,99,97,115,116,0,0]),
      {headers: {'Content-Type': 'application/wasm'}},
    ),
    builtins,
  ).then(() => false, (e) => e instanceof WebAssembly.CompileError);
  if (await _isCompileStreamingSupported) {
    return WebAssembly.compileStreaming(source, builtins);
  }
  return WebAssembly.compile(await (await source).arrayBuffer(), builtins);
}

class CompiledApp {
  constructor(module, builtins) {
    this.module = module;
    this.builtins = builtins;
  }

  // The second argument is an options object containing:
  // `loadDeferredModules` is a JS function that takes an array of module names
  //   matching wasm files produced by the dart2wasm compiler. It also takes a
  //   callback that should be invoked for each loaded module with 2 arguments:
  //   (1) the module name, (2) the loaded module in a format supported by
  //   `WebAssembly.compile` or `WebAssembly.compileStreaming`. The callback
  //   returns a Promise that resolves when the module is instantiated.
  //   loadDeferredModules should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  // `loadDeferredId` is a JS function that takes load ID produced by the
  //   compiler when the `use-load-ids` option is passed. Each load ID maps to
  //   one or more wasm files as specified in the emitted JSON file. It also
  //   takes a callback that should be invoked for each loaded module with 2
  //   arguments: (1) the module name, (2) the loaded module in a format
  //   supported by `WebAssembly.compile` or `WebAssembly.compileStreaming`.
  //   The callback returns a Promise that resolves when the module is
  //   instantiated.
  //   loadDeferredId should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  async instantiate(additionalImports, {loadDeferredModules, loadDeferredId} = {}) {
    let dartInstance;

    // Prints to the console
    function printToConsole(value) {
      if (typeof dartPrint == "function") {
        dartPrint(value);
        return;
      }
      if (typeof console == "object" && typeof console.log != "undefined") {
        console.log(value);
        return;
      }
      if (typeof print == "function") {
        print(value);
        return;
      }

      throw "Unable to print message: " + value;
    }

    // A special symbol attached to functions that wrap Dart functions.
    const jsWrappedDartFunctionSymbol = Symbol("JSWrappedDartFunction");

    function finalizeWrapper(dartFunction, wrapped) {
      wrapped.dartFunction = dartFunction;
      wrapped[jsWrappedDartFunctionSymbol] = true;
      return wrapped;
    }

    // Imports
    const dart2wasm = {
            AB: b => !!b,
      AC: Function.prototype.call.bind(DataView.prototype.setInt16),
      AD: x0 => x0.height,
      AE: x0 => x0.computedStyleMap(),
      AF: x0 => x0.clientX,
      AG: x0 => x0.minHeight,
      AH: (x0,x1) => x0.go(x1),
      AI: x0 => x0.id,
      AJ: x0 => x0.name,
      AK: () => globalThis.window,
      AL: (x0,x1,x2,x3) => x0.drawImage(x1,x2,x3),
      AM: (x0,x1) => x0.getPage(x1),
      AN: (x0,x1) => ({width: x0,height: x1}),
      AO: (x0,x1) => { x0.crossOrigin = x1 },
      AP: x0 => x0.type,
      AQ: x0 => x0.measurementId,
      AR: x0 => x0.code,
      B: s => printToConsole(s),
      BB: () => globalThis.document,
      BC: Function.prototype.call.bind(DataView.prototype.setUint16),
      BD: x0 => x0.width,
      BE: (x0,x1) => x0.get(x1),
      BF: x0 => x0.changedTouches,
      BG: x0 => x0.minWidth,
      BH: (x0,x1) => x0.querySelectorAll(x1),
      BI: x0 => x0.offsetHeight,
      BJ: x0 => x0.repetitionCount,
      BK: Function.prototype.call.bind(DataView.prototype.getBigUint64),
      BL: (x0,x1,x2,x3,x4,x5,x6,x7,x8,x9) => x0.drawImage(x1,x2,x3,x4,x5,x6,x7,x8,x9),
      BM: (x0,x1) => x0.getViewport(x1),
      BN: (x0,x1,x2) => ({width: x0,height: x1,facingMode: x2}),
      BO: (x0,x1) => { x0.lang = x1 },
      BP: x0 => x0.lastModified,
      BQ: x0 => x0.appId,
      BR: x0 => x0.message,
      C: Function.prototype.call.bind(Number.prototype.toString),
      CB: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      CC: Function.prototype.call.bind(DataView.prototype.setUint8),
      CD: x0 => x0.screen,
      CE: (o, p) => p in o,
      CF: x0 => x0.key,
      CG: x0 => x0.debugSkipFontRetryDelay,
      CH: (x0,x1) => x0.removeProperty(x1),
      CI: x0 => x0.offsetWidth,
      CJ: x0 => x0.frameCount,
      CK: x0 => x0.abort(),
      CL: (x0,x1) => x0.getContext(x1),
      CM: (x0,x1) => x0.render(x1),
      CN: (x0,x1) => x0.getUserMedia(x1),
      CO: (x0,x1) => { x0.type = x1 },
      CP: x0 => x0.name,
      CQ: x0 => x0.messagingSenderId,
      CR: x0 => x0.error,
      D: Function.prototype.call.bind(BigInt.prototype.toString),
      DB: (x0,x1) => x0.focus(x1),
      DC: Function.prototype.call.bind(DataView.prototype.setInt8),
      DD: o => {
        if (o === null || o === undefined) return 0;
        if (typeof(o) === 'string') return 1;
        return 2;
      },
      DE: (x0,x1) => { x0.textContent = x1 },
      DF: x0 => x0.identifier,
      DG: x0 => x0.status,
      DH: (x0,x1) => x0.add(x1),
      DI: x0 => x0.stopPropagation(),
      DJ: x0 => x0.selectedTrack,
      DK: () => new AbortController(),
      DL: x0 => x0.format,
      DM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      DN: x0 => x0.deviceId,
      DO: (x0,x1) => { x0.defer = x1 },
      DP: (x0,x1) => x0.item(x1),
      DQ: x0 => x0.authDomain,
      DR: x0 => x0.duration,
      E: (exn) => {
        let stackString = exn.toString();
        let frames = stackString.split('\n');
        let drop = 4;
        if (frames[0].startsWith('Error')) {
            drop += 1;
        }
        return frames.slice(drop).join('\n');
      },
      EB: () => ({}),
      EC: Function.prototype.call.bind(DataView.prototype.getInt8),
      ED: x0 => x0.tabIndex,
      EE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      EF: x0 => x0.touches,
      EG: x0 => new Uint8Array(x0),
      EH: x0 => x0.data,
      EI: x0 => x0.disabled,
      EJ: x0 => x0.completed,
      EK: (x0,x1,x2,x3,x4,x5) => ({method: x0,headers: x1,body: x2,credentials: x3,redirect: x4,signal: x5}),
      EL: (x0,x1,x2,x3,x4) => x0.getImageData(x1,x2,x3,x4),
      EM: (x0,x1) => x0.toBlob(x1),
      EN: x0 => x0.getCapabilities(),
      EO: (x0,x1) => { x0.async = x1 },
      EP: x0 => x0.length,
      EQ: x0 => x0.projectId,
      ER: (x0,x1) => { x0.playbackRate = x1 },
      F: () => new Error().stack,
      FB: (o, p, v) => o[p] = v,
      FC: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int8Array) return 1;
        return 2;
      },
      FD: (x0,x1) => x0.contains(x1),
      FE: x0 => x0.matches,
      FF: x0 => x0.pressure,
      FG: (x0,x1,x2) => x0.set(x1,x2),
      FH: (x0,x1) => x0.removeAttribute(x1),
      FI: (x0,x1) => { x0.min = x1 },
      FJ: x0 => x0.ready,
      FK: (x0,x1) => globalThis.fetch(x0,x1),
      FL: x0 => x0.data,
      FM: x0 => x0.cleanup(),
      FN: () => ({}),
      FO: (x0,x1) => { x0.id = x1 },
      FP: x0 => x0.files,
      FQ: x0 => x0.name,
      FR: (x0,x1) => { x0.loop = x1 },
      G: s => JSON.stringify(s),
      GB: () => [],
      GC: (o, start, length) => new Float64Array(o.buffer, o.byteOffset + start, length),
      GD: x0 => x0.activeElement,
      GE: (x0,x1) => x0.matchMedia(x1),
      GF: x0 => x0.tiltY,
      GG: x0 => x0.buffer,
      GH: (x0,x1) => { x0.value = x1 },
      GI: (x0,x1) => { x0.max = x1 },
      GJ: x0 => x0.tracks,
      GK: (x0,x1) => x0.get(x1),
      GL: x0 => x0.input,
      GM: x0 => x0.destroy(),
      GN: (x0,x1) => x0.applyConstraints(x1),
      GO: x0 => x0.videoHeight,
      GP: x0 => x0.target,
      GQ: (x0,x1,x2,x3,x4,x5,x6,x7) => ({apiKey: x0,authDomain: x1,databaseURL: x2,projectId: x3,storageBucket: x4,messagingSenderId: x5,measurementId: x6,appId: x7}),
      GR: (x0,x1) => { x0.crossOrigin = x1 },
      H: Function.prototype.call.bind(Number.prototype.toString),
      HB: (a, i) => a.push(i),
      HC: (o, start, length) => new Float32Array(o.buffer, o.byteOffset + start, length),
      HD: x0 => x0.parentNode,
      HE: x0 => x0.matches,
      HF: x0 => x0.tiltX,
      HG: x0 => x0.wasmMemory,
      HH: (x0,x1) => { x0.value = x1 },
      HI: (x0,x1) => { x0.disabled = x1 },
      HJ: () => globalThis.window.ImageDecoder,
      HK: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      HL: (x0,x1) => ({body: x0,icon: x1}),
      HM: x0 => x0.height,
      HN: (x0,x1) => { x0.whiteBalanceMode = x1 },
      HO: x0 => x0.videoWidth,
      HP: (x0,x1) => x0.replaceChildren(x1),
      HQ: (x0,x1) => globalThis.firebase_core.initializeApp(x0,x1),
      HR: (x0,x1) => { x0.preload = x1 },
      I: Function.prototype.call.bind(String.prototype.indexOf),
      IB: x0 => new Int8Array(x0),
      IC: (o, start, length) => new Uint32Array(o.buffer, o.byteOffset + start, length),
      ID: x0 => x0.tagName,
      IE: o => typeof o === 'function' && o[jsWrappedDartFunctionSymbol] === true,
      IF: x0 => x0.pointerType,
      IG: () => globalThis.window._flutter_skwasmInstance,
      IH: x0 => x0.value,
      II: (x0,x1) => { x0.scrollLeft = x1 },
      IJ: () => {
        return typeof process != "undefined" &&
               Object.prototype.toString.call(process) == "[object process]" &&
               process.platform == "win32"
      },
      IK: (x0,x1) => x0.forEach(x1),
      IL: (x0,x1) => new Notification(x0,x1),
      IM: x0 => x0.width,
      IN: x0 => x0.whiteBalanceMode,
      IO: x0 => x0.stream,
      IP: (x0,x1,x2) => x0.setAttribute(x1,x2),
      IQ: x0 => globalThis.firebase_core.initializeApp(x0),
      IR: x0 => x0.extraAssets,
      J: (s, p, i) => s.lastIndexOf(p, i),
      JB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI8ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      JC: (o, start, length) => new Int32Array(o.buffer, o.byteOffset + start, length),
      JD: x0 => x0.target,
      JE: f => f.dartFunction,
      JF: x0 => x0.pointerId,
      JG: x0 => x0.arrayBuffer(),
      JH: x0 => x0.selectionDirection,
      JI: (x0,x1) => { x0.spellcheck = x1 },
      JJ: () => {
        // On browsers return `globalThis.location.href`
        if (globalThis.location != null) {
          return globalThis.location.href;
        }
        return null;
      },
      JK: x0 => x0.name,
      JL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      JM: x0 => x0.promise,
      JN: (x0,x1) => { x0.exposureMode = x1 },
      JO: x0 => x0.play(),
      JP: (x0,x1) => { x0.accept = x1 },
      JQ: x0 => x0.storageBucket,
      JR: x0 => x0.fontManifest,
      K: o => o,
      KB: x0 => new Uint8Array(x0),
      KC: (o, start, length) => new Uint16Array(o.buffer, o.byteOffset + start, length),
      KD: x0 => x0.clientY,
      KE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      KF: x0 => x0.getCoalescedEvents(),
      KG: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof ArrayBuffer) return 1;
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
          return 2;
        }
        return 3;
      },
      KH: x0 => x0.selectionStart,
      KI: (x0,x1) => { x0.disabled = x1 },
      KJ: () => new XMLHttpRequest(),
      KK: x0 => x0.statusText,
      KL: (x0,x1) => { x0.onclick = x1 },
      KM: (x0,x1) => { x0.viewport = x1 },
      KN: x0 => x0.exposureMode,
      KO: x0 => x0.paused,
      KP: (x0,x1) => { x0.multiple = x1 },
      KQ: x0 => x0.databaseURL,
      KR: x0 => x0.assetManifest,
      L: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'number') return 1;
        return 2;
      },
      LB: x0 => new Uint8ClampedArray(x0),
      LC: (o, start, length) => new Int16Array(o.buffer, o.byteOffset + start, length),
      LD: x0 => x0.clientX,
      LE: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      LF: s => s.trimLeft(),
      LG: (x0,x1) => x0.fetch(x1),
      LH: x0 => x0.selectionEnd,
      LI: (x0,x1) => x0.getRandomValues(x1),
      LJ: (x0,x1,x2) => x0.open(x1,x2),
      LK: x0 => x0.url,
      LL: x0 => x0.focus(),
      LM: (x0,x1) => { x0.canvasContext = x1 },
      LN: (x0,x1) => { x0.focusMode = x1 },
      LO: (x0,x1,x2,x3) => x0.drawImage(x1,x2,x3),
      LP: (x0,x1) => { x0.type = x1 },
      LQ: x0 => x0.apiKey,
      LR: x0 => x0.buildConfig,
      M: x0 => x0.index,
      MB: x0 => new Int16Array(x0),
      MC: (o, start, length) => new Uint8ClampedArray(o.buffer, o.byteOffset + start, length),
      MD: (x0,x1,x2) => x0.addEventListener(x1,x2),
      ME: (p, s, f) => p.then(s, (e) => f(e, e === undefined)),
      MF: s => s.toUpperCase(),
      MG: x0 => x0.fontFallbackBaseUrl,
      MH: x0 => x0.value,
      MI: () => globalThis.crypto,
      MJ: (x0,x1) => x0.send(x1),
      MK: x0 => x0.status,
      ML: x0 => x0.close(),
      MM: (x0,x1) => { x0.width = x1 },
      MN: x0 => x0.focusMode,
      MO: (x0,x1,x2,x3,x4) => x0.getImageData(x1,x2,x3,x4),
      MP: (x0,x1,x2,x3) => x0.decrypt(x1,x2,x3),
      MQ: x0 => x0.options,
      MR: x0 => x0.length,
      N: o => String(o),
      NB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI16ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      NC: (o, start, length) => new Uint8Array(o.buffer, o.byteOffset + start, length),
      ND: (x0,x1,x2) => x0.setAttribute(x1,x2),
      NE: (o, i) => o[i],
      NF: x0 => x0.pop(),
      NG: (x0,x1,x2) => x0.slice(x1,x2),
      NH: x0 => x0.selectionDirection,
      NI: l => new DataView(new ArrayBuffer(l)),
      NJ: x0 => x0.send(),
      NK: x0 => x0.getReader(),
      NL: () => globalThis.Notification.permission,
      NM: x0 => x0.width,
      NN: x0 => x0.enumerateDevices(),
      NO: (x0,x1,x2) => x0.readBarcodes(x1,x2),
      NP: x0 => x0.subtle,
      NQ: () => globalThis.firebase_core.SDK_VERSION,
      NR: x0 => x0.getReader(),
      O: o => o === undefined,
      OB: x0 => new Uint16Array(x0),
      OC: (o, start, length) => new Int8Array(o.buffer, o.byteOffset + start, length),
      OD: (x0,x1) => x0.closest(x1),
      OE: o => o.length,
      OF: x0 => x0.flags,
      OG: (x0,x1) => x0.decode(x1),
      OH: x0 => x0.selectionStart,
      OI: x0 => new WeakRef(x0),
      OJ: x0 => x0.abort(),
      OK: x0 => x0.read(),
      OL: (a, i) => a.splice(i, 1)[0],
      OM: (x0,x1) => { x0.height = x1 },
      ON: x0 => x0.deviceId,
      OO: x0 => x0.text,
      OP: x0 => x0.crypto,
      OQ: (x0,x1,x2) => globalThis.firebase_core.registerVersion(x0,x1,x2),
      OR: x0 => x0.value,
      P: (x0,x1) => x0.exec(x1),
      PB: x0 => new Int32Array(x0),
      PC: (x0,x1) => x0.querySelector(x1),
      PD: (ms, c) =>
      setTimeout(() => dartInstance.exports.$invokeCallback(c),ms),
      PE: o => {
        if (o === undefined) return 1;
        var type = typeof o;
        if (type === 'boolean') return 2;
        if (type === 'number') return 3;
        if (type === 'string') return 4;
        if (o instanceof Array) return 5;
        if (ArrayBuffer.isView(o)) {
          if (o instanceof Int8Array) return 6;
          if (o instanceof Uint8Array) return 7;
          if (o instanceof Uint8ClampedArray) return 8;
          if (o instanceof Int16Array) return 9;
          if (o instanceof Uint16Array) return 10;
          if (o instanceof Int32Array) return 11;
          if (o instanceof Uint32Array) return 12;
          if (o instanceof Float32Array) return 13;
          if (o instanceof Float64Array) return 14;
          if (o instanceof DataView) return 15;
        }
        if (o instanceof ArrayBuffer) return 16;
        // Feature check for `SharedArrayBuffer` before doing a type-check.
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
            return 17;
        }
        if (o instanceof Promise) return 18;
        return 19;
      },
      PF: (a, s) => a.join(s),
      PG: (x0,x1) => x0.adoptText(x1),
      PH: x0 => x0.selectionEnd,
      PI: x0 => x0.deref(),
      PJ: x0 => x0.upload,
      PK: x0 => x0.value,
      PL: x0 => x0.canvasKitMaximumSurfaces,
      PM: x0 => x0.height,
      PN: x0 => x0.kind,
      PO: x0 => x0.format,
      PP: x0 => x0.isSecureContext,
      PQ: (x0,x1) => x0.debug(x1),
      PR: x0 => x0.done,
      Q: (x0,x1) => { x0.lastIndex = x1 },
      QB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      QC: (x0,x1) => x0.item(x1),
      QD: (handle) => clearTimeout(handle),
      QE: x0 => x0.language,
      QF: (x0,x1) => x0.error(x1),
      QG: x0 => x0.first(),
      QH: (x0,x1) => { x0.name = x1 },
      QI: () => globalThis.WeakRef,
      QJ: x0 => x0.readyState,
      QK: x0 => x0.done,
      QL: x0 => x0.nextSibling,
      QM: (x0,x1) => { x0.scale = x1 },
      QN: x0 => x0.mediaDevices,
      QO: x0 => x0.bytes,
      QP: (x0,x1,x2,x3,x4,x5,x6,x7) => x0.unwrapKey(x1,x2,x3,x4,x5,x6,x7),
      QQ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      QR: x0 => x0.read(),
      R: o => o,
      RB: x0 => new Uint32Array(x0),
      RC: x0 => x0.length,
      RD: x0 => x0.maxTouchPoints,
      RE: (x0,x1,x2,x3) => x0.register(x1,x2,x3),
      RF: () => globalThis.console,
      RG: x0 => x0.next(),
      RH: (x0,x1) => { x0.placeholder = x1 },
      RI: (o, offsetInBytes, lengthInBytes) => {
        var dst = new ArrayBuffer(lengthInBytes);
        new Uint8Array(dst).set(new Uint8Array(o, offsetInBytes, lengthInBytes));
        return new DataView(dst);
      },
      RJ: x0 => x0.responseURL,
      RK: x0 => x0.cancel(),
      RL: (x0,x1) => x0.debug(x1),
      RM: x0 => x0.document,
      RN: x0 => x0.facingMode,
      RO: x0 => x0.y,
      RP: (x0,x1,x2,x3,x4,x5) => x0.importKey(x1,x2,x3,x4,x5),
      RQ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      RR: x0 => x0.body,
      S: (s, m) => {
        try {
          return new RegExp(s, m);
        } catch (e) {
          return String(e);
        }
      },
      SB: x0 => new Float32Array(x0),
      SC: (x0,x1) => x0.querySelectorAll(x1),
      SD: x0 => x0.platform,
      SE: () => globalThis.window.FinalizationRegistry,
      SF: s => s.trimRight(),
      SG: x0 => x0.current(),
      SH: (x0,x1) => { x0.autocomplete = x1 },
      SI: (a, s, e) => a.slice(s, e),
      SJ: x0 => x0.statusText,
      SK: x0 => x0.body,
      SL: x0 => x0.hostElement,
      SM: x0 => x0.numPages,
      SN: x0 => x0.mediaDevices,
      SO: x0 => x0.x,
      SP: (x0,x1,x2,x3) => x0.generateKey(x1,x2,x3),
      SQ: (x0,x1) => ({createScript: x0,createScriptURL: x1}),
      SR: x0 => x0.assetBase,
      T: o => o instanceof RegExp,
      TB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      TC: (x0,x1) => x0.getAttribute(x1),
      TD: s => new Date(s * 1000).getTimezoneOffset() * 60,
      TE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      TF: x0 => x0.blur(),
      TG: (x0,x1) => new Intl.v8BreakIterator(x0,x1),
      TH: (x0,x1) => { x0.type = x1 },
      TI: (a, i) => a.splice(i, 1),
      TJ: x0 => x0.getAllResponseHeaders(),
      TK: x0 => x0.headers,
      TL: x0 => x0.location,
      TM: x0 => x0.promise,
      TN: () => globalThis.BarcodeDetector.getSupportedFormats(),
      TO: x0 => x0.bottomLeft,
      TP: (x0,x1,x2,x3,x4) => x0.wrapKey(x1,x2,x3,x4),
      TQ: (x0,x1,x2) => x0.createPolicy(x1,x2),
      TR: x0 => x0.loader,
      U: (string, times) => string.repeat(times),
      UB: x0 => new Float64Array(x0),
      UC: x0 => x0.remove(),
      UD: Date.now,
      UE: x0 => new window.FinalizationRegistry(x0),
      UF: x0 => x0.button,
      UG: x0 => x0.v8BreakIterator,
      UH: (x0,x1) => { x0.name = x1 },
      UI: a => a.pop(),
      UJ: x0 => x0.status,
      UK: x0 => x0.signal,
      UL: (x0,x1) => x0.getModifierState(x1),
      UM: (x0,x1) => { x0.cMapPacked = x1 },
      UN: (x0,x1) => x0.call(x1),
      UO: x0 => x0.bottomRight,
      UP: (x0,x1,x2) => x0.exportKey(x1,x2),
      UQ: (x0,x1) => x0.createScriptURL(x1),
      UR: () => globalThis._flutter,
      V: o => o,
      VB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF64ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      VC: (x0,x1) => x0.appendChild(x1),
      VD: (x0,x1) => x0.contains(x1),
      VE: (x0,x1) => x0.unregister(x1),
      VF: (x0,x1) => x0.prepend(x1),
      VG: () => globalThis.Intl,
      VH: (x0,x1) => { x0.placeholder = x1 },
      VI: x0 => x0.naturalHeight,
      VJ: x0 => x0.response,
      VK: x0 => ({type: x0}),
      VL: x0 => x0.metaKey,
      VM: (x0,x1) => { x0.cMapUrl = x1 },
      VN: x0 => x0.reset,
      VO: x0 => x0.topRight,
      VP: x0 => x0.sessionStorage,
      VQ: (x0,x1,x2) => x0.createScript(x1,x2),
      W: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'boolean') return 1;
        return 2;
      },
      WB: x0 => new ArrayBuffer(x0),
      WC: (x0,x1) => x0.append(x1),
      WD: (decoder, codeUnits) => decoder.decode(codeUnits),
      WE: x0 => x0.preventDefault(),
      WF: x0 => x0.parentElement,
      WG: (x0,x1) => x0.segment(x1),
      WH: (x0,x1) => { x0.scrollTop = x1 },
      WI: x0 => x0.naturalWidth,
      WJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      WK: (x0,x1) => new Blob(x0,x1),
      WL: x0 => x0.altKey,
      WM: (x0,x1) => { x0.data = x1 },
      WN: x0 => x0.stopContinuousDecode,
      WO: x0 => x0.topLeft,
      WP: (x0,x1) => x0.getRandomValues(x1),
      WQ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      X: x0 => x0.dotAll,
      XB: (x0,x1,x2) => new Uint8Array(x0,x1,x2),
      XC: (x0,x1,x2,x3) => x0.setProperty(x1,x2,x3),
      XD: () => new TextDecoder("utf-8", {fatal: true}),
      XE: x0 => x0.parent,
      XF: x0 => x0.innerHeight,
      XG: x0 => x0.index,
      XH: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      XI: (x0,x1) => x0.createElement(x1),
      XJ: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      XK: x0 => globalThis.URL.createObjectURL(x0),
      XL: x0 => x0.ctrlKey,
      XM: x0 => x0.baseURI,
      XN: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      XO: x0 => x0.position,
      XP: (x0,x1,x2,x3) => x0.encrypt(x1,x2,x3),
      XQ: (o, p) => delete o[p],
      Y: x0 => x0.unicode,
      YB: (x0,x1,x2) => new DataView(x0,x1,x2),
      YC: x0 => x0.style,
      YD: () => new TextDecoder("utf-8", {fatal: false}),
      YE: x0 => x0.timeStamp,
      YF: x0 => x0.innerWidth,
      YG: x0 => x0.next(),
      YH: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      YI: (x0,x1) => { x0.pointerEvents = x1 },
      YJ: (x0,x1,x2,x3) => x0.removeEventListener(x1,x2,x3),
      YK: (x0,x1) => x0.createElement(x1),
      YL: x0 => x0.isComposing,
      YM: (x0,x1,x2) => x0.setProperty(x1,x2),
      YN: (x0,x1,x2,x3) => x0.call(x1,x2,x3),
      YO: x0 => x0.isValid,
      YP: () => globalThis.removeSplashFromWeb(),
      YQ: (x0,x1) => { x0.text = x1 },
      Z: x0 => x0.ignoreCase,
      ZB: (o, p) => o[p],
      ZC: x0 => x0.debugShowSemanticsNodes,
      ZD: (a, i, v) => a[i] = v,
      ZE: (x0,x1) => x0.hasAttribute(x1),
      ZF: x0 => x0.height,
      ZG: x0 => x0.value,
      ZH: s => {
        if (/[[\]{}()*+?.\\^$|]/.test(s)) {
            s = s.replace(/[[\]{}()*+?.\\^$|]/g, '\\$&');
        }
        return s;
      },
      ZI: (x0,x1) => { x0.height = x1 },
      ZJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      ZK: x0 => x0.click(),
      ZL: x0 => x0.code,
      ZM: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      ZN: x0 => x0.text,
      ZO: (x0,x1,x2,x3) => ({formats: x0,tryHarder: x1,tryRotate: x2,tryInvert: x3}),
      ZP: x0 => globalThis.firebase_remote_config.fetchAndActivate(x0),
      ZQ: (x0,x1) => { x0.text = x1 },
      a: x0 => x0.multiline,
      aB: (o) => new DataView(o.buffer, o.byteOffset, o.byteLength),
      aC: (x0,x1) => x0.warn(x1),
      aD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI8ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      aE: x0 => x0.type,
      aF: x0 => x0.width,
      aG: x0 => x0.done,
      aH: x0 => x0.keyCode,
      aI: (x0,x1) => { x0.width = x1 },
      aJ: x0 => x0.withCredentials,
      aK: x0 => x0.remove(),
      aL: x0 => x0.repeat,
      aM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      aN: x0 => x0.barcodeFormat,
      aO: (x0,x1,x2) => ({tryHarder: x0,tryRotate: x1,tryInvert: x2}),
      aP: x0 => globalThis.firebase_remote_config.getRemoteConfig(x0),
      aQ: x0 => x0.trustedTypes,
      b: (exn) => {
        if (exn instanceof Error) {
          return exn.stack;
        } else {
          return null;
        }
      },
      bB: Function.prototype.call.bind(Object.getOwnPropertyDescriptor(DataView.prototype, 'byteLength').get),
      bC: x0 => x0.console,
      bD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI16ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      bE: (x0,x1) => x0.getModifierState(x1),
      bF: x0 => x0.clientHeight,
      bG: (o, m, a) => o[m].apply(o, a),
      bH: (x0,x1) => x0.scrollIntoView(x1),
      bI: x0 => x0.style,
      bJ: (x0,x1) => { x0.timeout = x1 },
      bK: x0 => globalThis.URL.revokeObjectURL(x0),
      bL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      bM: (x0,x1,x2) => x0.addEventListener(x1,x2),
      bN: x0 => x0.rawBytes,
      bO: () => globalThis.ZXingWASM,
      bP: x0 => globalThis.firebase_core.getApp(x0),
      bQ: () => globalThis.console,
      c: (c) =>
      queueMicrotask(() => dartInstance.exports.$invokeCallback(c)),
      cB: o => o.byteOffset,
      cC: () => globalThis.window,
      cD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      cE: x0 => x0.buttons,
      cF: x0 => x0.clientWidth,
      cG: x0 => x0.iterator,
      cH: x0 => x0.multiViewEnabled,
      cI: (x0,x1) => { x0.src = x1 },
      cJ: (x0,x1,x2) => x0.setRequestHeader(x1,x2),
      cK: (o, a) => o + a,
      cL: (x0,x1) => x0.canShare(x1),
      cM: x0 => x0.preventDefault(),
      cN: x0 => x0.y,
      cO: (x0,x1) => { x0.srcObject = x1 },
      cP: () => globalThis.firebase_core.getApp(),
      cQ: x0 => x0.trustedTypes,
      d: (x0,x1) => x0.didCreateEngineInitializer(x1),
      dB: o => o.buffer,
      dC: (o, c) => o instanceof c,
      dD: (s) => +s,
      dE: x0 => x0.ctrlKey,
      dF: x0 => x0.isConnected,
      dG: () => globalThis.Symbol,
      dH: (x0,x1) => x0.replaceWith(x1),
      dI: () => globalThis.document,
      dJ: (x0,x1) => { x0.withCredentials = x1 },
      dK: x0 => x0.body,
      dL: (x0,x1) => x0.share(x1),
      dM: x0 => x0.key,
      dN: x0 => x0.x,
      dO: x0 => ({willReadFrequently: x0}),
      dP: x0 => x0.name,
      dQ: x0 => x0.firstChild,
      e: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      eB: Function.prototype.call.bind(DataView.prototype.getUint8),
      eC: (x0,x1) => x0[x1],
      eD: s => {
        if (!/^\s*[+-]?(?:Infinity|NaN|(?:\.\d+|\d+(?:\.\d*)?)(?:[eE][+-]?\d+)?)\s*$/.test(s)) {
          return NaN;
        }
        return parseFloat(s);
      },
      eE: x0 => x0.getBoundingClientRect(),
      eF: x0 => x0.head,
      eG: (x0,x1) => new Intl.Segmenter(x0,x1),
      eH: (x0,x1) => { x0.className = x1 },
      eI: x0 => x0.src,
      eJ: (x0,x1) => { x0.responseType = x1 },
      eK: (x0,x1) => { x0.download = x1 },
      eL: x0 => x0.message,
      eM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      eN: x0 => x0.resultPoints,
      eO: (x0,x1,x2) => x0.getContext(x1,x2),
      eP: (x0,x1) => globalThis.firebase_remote_config.getString(x0,x1),
      eQ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      f: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      fB: (b, o) => new DataView(b, o),
      fC: x0 => x0.length,
      fD: s => s.trim(),
      fE: x0 => x0.y,
      fF: (x0,x1) => { x0.content = x1 },
      fG: x0 => x0.Segmenter,
      fH: (x0,x1) => { x0.tabIndex = x1 },
      fI: x0 => x0.close(),
      fJ: (o, p) => p in o,
      fK: (x0,x1) => { x0.display = x1 },
      fL: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      fM: x0 => x0.getTracks(),
      fN: x0 => x0.message,
      fO: () => new BarcodeDetector(),
      fP: x0 => x0.message,
      fQ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      g: (x0,x1) => ({initializeEngine: x0,autoStart: x1}),
      gB: (b, o, l) => new DataView(b, o, l),
      gC: (string, token) => string.split(token),
      gD: x0 => x0.classList,
      gE: x0 => x0.x,
      gF: (x0,x1) => { x0.name = x1 },
      gG: () => new TextDecoder(),
      gH: (x0,x1) => { x0.action = x1 },
      gI: (o, p, v) => o[p] = v,
      gJ: x0 => x0.groups,
      gK: x0 => x0.style,
      gL: x0 => x0.children,
      gM: x0 => x0.stop(),
      gN: x0 => x0.videoElement,
      gO: x0 => ({formats: x0}),
      gP: x0 => x0.code,
      gQ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      h: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      hB: Function.prototype.call.bind(DataView.prototype.getFloat64),
      hC: o => o instanceof Array,
      hD: x0 => x0.relatedTarget,
      hE: x0 => x0.top,
      hF: (x0,x1) => x0.removeChild(x1),
      hG: (map, o, v) => map.set(o, v),
      hH: (x0,x1) => { x0.method = x1 },
      hI: x0 => x0.height,
      hJ: x0 => x0.decode(),
      hK: (x0,x1) => { x0.href = x1 },
      hL: (x0,x1,x2) => ({files: x0,title: x1,text: x2}),
      hM: (x0,x1) => { x0.transform = x1 },
      hN: x0 => x0.decodeContinuously,
      hO: x0 => new BarcodeDetector(x0),
      hP: () => globalThis.Notification.requestPermission(),
      hQ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      i: x0 => new Promise(x0),
      iB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float64Array) return 1;
        return 2;
      },
      iC: (a, i) => a[i],
      iD: x0 => x0.hasFocus(),
      iE: x0 => x0.left,
      iF: x0 => x0.firstChild,
      iG: (map, o) => map.get(o),
      iH: (x0,x1) => { x0.noValidate = x1 },
      iI: x0 => x0.width,
      iJ: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      iK: () => globalThis.document,
      iL: (x0,x1) => ({files: x0,text: x1}),
      iM: x0 => x0.getVideoTracks(),
      iN: (x0,x1) => new ZXing.BrowserMultiFormatReader(x0,x1),
      iO: (x0,x1) => x0.detect(x1),
      iP: (x0,x1) => ({vapidKey: x0,serviceWorkerRegistration: x1}),
      iQ: (x0,x1) => { x0.draggable = x1 },
      j: (x0,x1,x2) => x0.call(x1,x2),
      jB: Function.prototype.call.bind(DataView.prototype.setFloat64),
      jC: a => a.length,
      jD: x0 => x0.shiftKey,
      jE: x0 => x0.scrollTop,
      jF: x0 => x0.viewConstraints,
      jG: () => new WeakMap(),
      jH: x0 => x0.click(),
      jI: (x0,x1,x2,x3,x4,x5) => x0.createImageBitmap(x1,x2,x3,x4,x5),
      jJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      jK: (x0,x1,x2,x3) => x0.putImageData(x1,x2,x3),
      jL: (x0,x1) => ({files: x0,title: x1}),
      jM: x0 => x0.getSettings(),
      jN: (x0,x1) => ({width: x0,height: x1}),
      jO: x0 => x0.rawValue,
      jP: (x0,x1) => globalThis.firebase_messaging.getToken(x0,x1),
      jQ: x0 => x0.close(),
      k: (constructor, args) => {
        const factoryFunction = constructor.bind.apply(
            constructor, [null, ...args]);
        return new factoryFunction();
      },
      kB: (t, s) => t.set(s),
      kC: (x0,x1) => x0.test(x1),
      kD: x0 => x0.body,
      kE: x0 => x0.offsetTop,
      kF: x0 => x0.hostElement,
      kG: (handle) => clearInterval(handle),
      kH: (x0,x1) => x0.getElementsByClassName(x1),
      kI: (x0,x1,x2) => x0.createImageBitmap(x1,x2),
      kJ: (x0,x1,x2) => x0.addEventListener(x1,x2),
      kK: x0 => x0.arrayBuffer(),
      kL: x0 => ({files: x0}),
      kM: x0 => x0.facingMode,
      kN: (x0,x1,x2) => ({width: x0,height: x1,facingMode: x2}),
      kO: x0 => x0.format,
      kP: x0 => x0.link,
      kQ: x0 => x0.disconnect(),
      l: x0 => new Array(x0),
      lB: Function.prototype.call.bind(DataView.prototype.setFloat32),
      lC: x0 => x0.userAgent,
      lD: x0 => x0.visibilityState,
      lE: x0 => x0.scrollLeft,
      lF: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      lG: (ms, c) =>
      setInterval(() => dartInstance.exports.$invokeCallback(c), ms),
      lH: (x0,x1) => x0.dispatchEvent(x1),
      lI: (x0,x1) => x0.createImageBitmap(x1),
      lJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      lK: (x0,x1) => x0.transferFromImageBitmap(x1),
      lL: (x0,x1) => ({title: x0,text: x1}),
      lM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      lN: x0 => x0.facingMode,
      lO: x0 => x0.y,
      lP: x0 => x0.analyticsLabel,
      lQ: (x0,x1) => { x0.src = x1 },
      m: o => [o],
      mB: Function.prototype.call.bind(DataView.prototype.getFloat32),
      mC: x0 => x0.navigator,
      mD: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      mE: x0 => x0.offsetLeft,
      mF: x0 => ({runApp: x0}),
      mG: () => Date.now(),
      mH: (x0,x1) => x0.createEvent(x1),
      mI: x0 => new Blob(x0),
      mJ: x0 => x0.send(),
      mK: x0 => x0.rasterEndMilliseconds,
      mL: x0 => ({text: x0}),
      mM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      mN: x0 => x0.height,
      mO: x0 => x0.x,
      mP: x0 => x0.image,
      mQ: x0 => x0.pause(),
      n: (o0, o1) => [o0, o1],
      nB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float32Array) return 1;
        return 2;
      },
      nC: Function.prototype.call.bind(String.prototype.toLowerCase),
      nD: x0 => x0.disconnect(),
      nE: x0 => x0.offsetParent,
      nF: Function.prototype.call.bind(DataView.prototype.getBigInt64),
      nG: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      nH: (x0,x1,x2,x3) => x0.initEvent(x1,x2,x3),
      nI: x0 => x0.close(),
      nJ: x0 => x0.status,
      nK: x0 => x0.rasterStartMilliseconds,
      nL: () => ({}),
      nM: (x0,x1) => x0.append(x1),
      nN: x0 => x0.width,
      nO: x0 => x0.cornerPoints,
      nP: x0 => x0.body,
      nQ: x0 => x0.currentTime,
      o: (o0, o1, o2) => [o0, o1, o2],
      oB: Function.prototype.call.bind(DataView.prototype.getUint32),
      oC: Object.is,
      oD: x0 => new Intl.Locale(x0),
      oE: x0 => x0.offsetY,
      oF: Function.prototype.call.bind(DataView.prototype.setBigInt64),
      oG: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF64ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      oH: x0 => x0.readText(),
      oI: x0 => x0.naturalHeight,
      oJ: x0 => x0.response,
      oK: x0 => x0.imageBitmaps,
      oL: (x0,x1,x2) => new File(x0,x1,x2),
      oM: (x0,x1) => { x0.onpause = x1 },
      oN: x0 => x0.attachStreamToVideo,
      oO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      oP: x0 => x0.title,
      oQ: x0 => x0.resume(),
      p: (o0, o1, o2, o3) => [o0, o1, o2, o3],
      pB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint32Array) return 1;
        return 2;
      },
      pC: x0 => x0.vendor,
      pD: x0 => x0.region,
      pE: x0 => x0.offsetX,
      pF: (o, start, length) => new BigInt64Array(o.buffer, o.byteOffset + start, length),
      pG: (x0,x1,x2,x3) => x0.pushState(x1,x2,x3),
      pH: x0 => x0.clipboard,
      pI: x0 => x0.naturalWidth,
      pJ: (x0,x1,x2) => x0.setRequestHeader(x1,x2),
      pK: (x0,x1) => { x0.height = x1 },
      pL: (x0,x1) => { x0.type = x1 },
      pM: (x0,x1) => { x0.onplay = x1 },
      pN: () => new Map(),
      pO: (x0,x1,x2,x3) => x0.toBlob(x1,x2,x3),
      pP: x0 => x0.fcmOptions,
      pQ: (x0,x1) => { x0.currentTime = x1 },
      q: (x0,x1,x2) => { x0[x1] = x2 },
      qB: Function.prototype.call.bind(DataView.prototype.getInt32),
      qC: (x0,x1) => x0.createTextNode(x1),
      qD: x0 => x0.script,
      qE: (o, p, r) => o.replace(p, () => r),
      qF: () => typeof dartUseDateNowForTicks !== "undefined",
      qG: x0 => x0.history,
      qH: (x0,x1) => x0.writeText(x1),
      qI: (x0,x1) => { x0.src = x1 },
      qJ: (x0,x1) => { x0.responseType = x1 },
      qK: (x0,x1) => { x0.width = x1 },
      qL: x0 => x0.userAgent,
      qM: (x0,x1) => { x0.controls = x1 },
      qN: (x0,x1,x2) => x0.set(x1,x2),
      qO: x0 => x0.size,
      qP: x0 => x0.notification,
      qQ: x0 => x0.state,
      r: (o, p) => o[p],
      rB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int32Array) return 1;
        return 2;
      },
      rC: (x0,x1) => { x0.id = x1 },
      rD: x0 => x0.language,
      rE: (o, p, r) => o.replaceAll(p, () => r),
      rF: () => Date.now(),
      rG: x0 => x0.search,
      rH: x0 => x0.unlock(),
      rI: x0 => x0.displayHeight,
      rJ: () => new XMLHttpRequest(),
      rK: x0 => x0.convertToBlob(),
      rL: (x0,x1) => x0.getItem(x1),
      rM: (x0,x1) => { x0.pointerEvents = x1 },
      rN: (x0,x1) => x0.querySelector(x1),
      rO: (x0,x1,x2,x3,x4,x5) => x0.drawImage(x1,x2,x3,x4,x5),
      rP: x0 => x0.messageId,
      rQ: () => new AudioContext(),
      s: () => globalThis,
      sB: o => o instanceof Uint16Array,
      sC: (x0,x1) => { x0.nonce = x1 },
      sD: x0 => x0.languages,
      sE: x0 => x0.deltaMode,
      sF: () => 1000 * performance.now(),
      sG: x0 => x0.location,
      sH: (x0,x1) => x0.lock(x1),
      sI: x0 => x0.displayWidth,
      sJ: o => o.byteLength,
      sK: (x0,x1,x2) => new ImageData(x0,x1,x2),
      sL: x0 => x0.localStorage,
      sM: (x0,x1) => { x0.transformOrigin = x1 },
      sN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      sO: x0 => x0.height,
      sP: x0 => x0.from,
      sQ: (x0,x1) => x0.createMediaElementSource(x1),
      t: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      tB: Function.prototype.call.bind(DataView.prototype.getUint16),
      tC: x0 => x0.nonce,
      tD: (x0,x1) => x0.observe(x1),
      tE: x0 => x0.deltaY,
      tF: (x0,x1) => x0.requestAnimationFrame(x1),
      tG: x0 => x0.pathname,
      tH: x0 => x0.orientation,
      tI: x0 => x0.duration,
      tJ: () => new FileReader(),
      tK: (x0,x1) => x0.getContext(x1),
      tL: (x0,x1) => x0.key(x1),
      tM: (x0,x1) => { x0.objectFit = x1 },
      tN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      tO: x0 => x0.width,
      tP: x0 => x0.collapseKey,
      tQ: x0 => x0.createGain(),
      u: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      uB: o => o instanceof Int16Array,
      uC: () => globalThis.window.flutterConfiguration,
      uD: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      uE: x0 => x0.deltaX,
      uF: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      uG: (x0,x1,x2,x3) => x0.replaceState(x1,x2,x3),
      uH: (x0,x1) => x0.querySelector(x1),
      uI: (x0,x1) => ({frameIndex: x0,completeFramesOnly: x1}),
      uJ: (x0,x1) => x0.readAsArrayBuffer(x1),
      uK: (x0,x1) => new OffscreenCanvas(x0,x1),
      uL: x0 => x0.length,
      uM: (x0,x1) => { x0.width = x1 },
      uN: (x0,x1) => x0.appendChild(x1),
      uO: (x0,x1) => { x0.src = x1 },
      uP: x0 => x0.data,
      uQ: x0 => x0.createStereoPanner(),
      v: (x0,x1) => ({addView: x0,removeView: x1}),
      vB: Function.prototype.call.bind(DataView.prototype.getInt16),
      vC: (x0,x1) => x0.attachShadow(x1),
      vD: x0 => new ResizeObserver(x0),
      vE: x0 => x0.wheelDeltaY,
      vF: x0 => x0.now(),
      vG: o => {
        const proto = Object.getPrototypeOf(o);
        return proto === Object.prototype || proto === null;
      },
      vH: (x0,x1) => { x0.title = x1 },
      vI: (x0,x1) => x0.decode(x1),
      vJ: x0 => x0.result,
      vK: x0 => x0.allocationSize(),
      vL: (x0,x1,x2) => x0.setItem(x1,x2),
      vM: (x0,x1) => { x0.height = x1 },
      vN: x0 => x0.head,
      vO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      vP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      vQ: (x0,x1) => x0.connect(x1),
      w: (l, r) => l === r,
      wB: o => o instanceof Uint8ClampedArray,
      wC: (x0,x1) => x0.createElement(x1),
      wD: (x0,x1) => x0.getPropertyValue(x1),
      wE: x0 => x0.wheelDeltaX,
      wF: x0 => x0.performance,
      wG: o => Object.keys(o),
      wH: (x0,x1) => x0.vibrate(x1),
      wI: x0 => x0.image,
      wJ: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      wK: (x0,x1) => x0.copyTo(x1),
      wL: (x0,x1) => x0.removeItem(x1),
      wM: x0 => x0.getSupportedConstraints(),
      wN: (x0,x1) => { x0.onerror = x1 },
      wO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      wP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      wQ: x0 => x0.load(),
      x: x0 => x0.random(),
      xB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint8Array) return 1;
        return 2;
      },
      xC: x0 => x0.scale,
      xD: x0 => globalThis.parseFloat(x0),
      xE: x0 => x0.bottom,
      xF: (d, digits) => d.toFixed(digits),
      xG: x0 => x0.state,
      xH: x0 => x0.content,
      xI: x0 => x0.close(),
      xJ: x0 => x0.type,
      xK: (x0,x1) => { x0.height = x1 },
      xL: () => ({}),
      xM: x0 => ({ideal: x0}),
      xN: (x0,x1) => x0.removeChild(x1),
      xO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      xP: (x0,x1) => ({next: x0,error: x1}),
      xQ: x0 => x0.destination,
      y: () => globalThis.Math,
      yB: Function.prototype.call.bind(DataView.prototype.setInt32),
      yC: x0 => x0.visualViewport,
      yD: (x0,x1) => x0.getComputedStyle(x1),
      yE: x0 => x0.right,
      yF: x0 => x0.maxHeight,
      yG: x0 => x0.hash,
      yH: x0 => x0.document,
      yI: (x0,x1,x2,x3,x4) => ({type: x0,data: x1,premultiplyAlpha: x2,colorSpaceConversion: x3,preferAnimation: x4}),
      yJ: x0 => x0.vendor,
      yK: (x0,x1) => { x0.width = x1 },
      yL: x0 => globalThis.pdfjsLib.getDocument(x0),
      yM: (x0,x1,x2) => ({width: x0,height: x1,deviceId: x2}),
      yN: (x0,x1) => { x0.onload = x1 },
      yO: (x0,x1) => { x0.oncancel = x1 },
      yP: (x0,x1) => globalThis.firebase_messaging.onMessage(x0,x1),
      yQ: (x0,x1) => { x0.value = x1 },
      z: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      zB: Function.prototype.call.bind(DataView.prototype.setUint32),
      zC: x0 => x0.devicePixelRatio,
      zD: x0 => x0.documentElement,
      zE: x0 => x0.clientY,
      zF: x0 => x0.maxWidth,
      zG: x0 => x0.state,
      zH: (x0,x1,x2) => x0.insertBefore(x1,x2),
      zI: x0 => new window.ImageDecoder(x0),
      zJ: x0 => x0.navigator,
      zK: (x0,x1) => x0.toDataURL(x1),
      zL: (x0,x1) => x0.getContext(x1),
      zM: x0 => ({video: x0}),
      zN: (x0,x1) => { x0.src = x1 },
      zO: (x0,x1) => { x0.onchange = x1 },
      zP: x0 => globalThis.firebase_messaging.getMessaging(x0),
      zQ: x0 => x0.gain,

    };

    const baseImports = {
      _: dart2wasm,
      Math: Math,
      Date: Date,
      Object: Object,
      Array: Array,
      Reflect: Reflect,
      WebAssembly: {
        JSTag: WebAssembly.JSTag,
      },
      "": new Proxy({}, { get(_, prop) { return prop; } }),

    };

    

    dartInstance = await WebAssembly.instantiate(this.module, {
      ...baseImports,
      ...additionalImports,
      
    });

    return new InstantiatedApp(this, dartInstance);
  }
}

class InstantiatedApp {
  constructor(compiledApp, instantiatedModule) {
    this.compiledApp = compiledApp;
    this.instantiatedModule = instantiatedModule;
  }

  // Call the main function with the given arguments.
  invokeMain(...args) {
    this.instantiatedModule.exports.$invokeMain(args);
  }
}
