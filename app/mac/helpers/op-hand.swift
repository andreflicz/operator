// Op's hands: see the screen, move the mouse, click, type, press keys, scroll. Coordinates are screen points
// (the same numbers as the picture `shot` saves, which is scaled to points).
//   op-hand shot <out.png>            the whole main screen, scaled to points; prints {"w":…, "h":…}
//   op-hand click <x> <y> [n] [right] (n = 2 for a double click)
//   op-hand move <x> <y>
//   op-hand drag <x1> <y1> <x2> <y2>
//   op-hand type <text>
//   op-hand key <combo>               e.g. cmd+s, cmd+shift+4, return, esc, tab, up, f5
//   op-hand scroll <x> <y> <dy>       dy > 0 scrolls down
//   op-hand trust                     {"access":bool,"screen":bool}
import Foundation
import CoreGraphics
import ApplicationServices

func out(_ o: [String: Any]) { let d = try! JSONSerialization.data(withJSONObject: o); FileHandle.standardOutput.write(d); FileHandle.standardOutput.write("\n".data(using: .utf8)!) }
func fail(_ s: String) -> Never { out(["ok": false, "error": s]); exit(1) }
let a = CommandLine.arguments
guard a.count > 1 else { fail("no command") }
let src = CGEventSource(stateID: .hidSystemState)
func num(_ i: Int) -> Double { guard a.count > i, let v = Double(a[i]) else { fail("missing number") }; return v }
func post(_ e: CGEvent?) { e?.post(tap: .cghidEventTap); usleep(12000) }
func mouse(_ t: CGEventType, _ p: CGPoint, _ b: CGMouseButton = .left, _ n: Int64 = 1) { let e = CGEvent(mouseEventSource: src, mouseType: t, mouseCursorPosition: p, mouseButton: b); e?.setIntegerValueField(.mouseEventClickState, value: n); post(e) }
func need() { if !AXIsProcessTrusted() { fail("Operator needs Accessibility: System Settings → Privacy & Security → Accessibility → turn on Operator.") } }

let KEYS: [String: CGKeyCode] = ["a":0,"s":1,"d":2,"f":3,"h":4,"g":5,"z":6,"x":7,"c":8,"v":9,"b":11,"q":12,"w":13,"e":14,"r":15,"y":16,"t":17,"1":18,"2":19,"3":20,"4":21,"6":22,"5":23,"=":24,"9":25,"7":26,"-":27,"8":28,"0":29,"]":30,"o":31,"u":32,"[":33,"i":34,"p":35,"return":36,"enter":36,"l":37,"j":38,"'":39,"k":40,";":41,"\\":42,",":43,"/":44,"n":45,"m":46,".":47,"tab":48,"space":49,"`":50,"delete":51,"backspace":51,"esc":53,"escape":53,"f5":96,"f6":97,"f7":98,"f3":99,"f8":100,"f9":101,"f11":103,"f10":109,"f12":111,"home":115,"pageup":116,"forwarddelete":117,"f4":118,"end":119,"f2":120,"pagedown":121,"f1":122,"left":123,"right":124,"down":125,"up":126]

switch a[1] {
case "trust":
  out(["ok": true, "access": AXIsProcessTrusted(), "screen": CGPreflightScreenCaptureAccess()])
case "shot":
  guard a.count > 2 else { fail("no file") }
  let f = a[2], b = CGDisplayBounds(CGMainDisplayID())
  let p = Process(); p.executableURL = URL(fileURLWithPath: "/usr/sbin/screencapture"); p.arguments = ["-x", "-m", "-t", "png", f]
  try? p.run(); p.waitUntilExit()
  guard FileManager.default.fileExists(atPath: f) else { fail("Operator needs Screen Recording: System Settings → Privacy & Security → Screen Recording → turn on Operator.") }
  let s = Process(); s.executableURL = URL(fileURLWithPath: "/usr/bin/sips"); s.arguments = ["--resampleWidth", String(Int(b.width)), f]; s.standardOutput = FileHandle.nullDevice
  try? s.run(); s.waitUntilExit()
  out(["ok": true, "file": f, "w": Int(b.width), "h": Int(b.height)])
case "click":
  need(); let p = CGPoint(x: num(2), y: num(3)), n = a.count > 4 ? max(1, Int(a[4]) ?? 1) : 1, r = a.contains("right")
  mouse(.mouseMoved, p)
  for i in 1...n { mouse(r ? .rightMouseDown : .leftMouseDown, p, r ? .right : .left, Int64(i)); mouse(r ? .rightMouseUp : .leftMouseUp, p, r ? .right : .left, Int64(i)) }
  out(["ok": true])
case "move":
  need(); mouse(.mouseMoved, CGPoint(x: num(2), y: num(3))); out(["ok": true])
case "drag":
  need(); let p1 = CGPoint(x: num(2), y: num(3)), p2 = CGPoint(x: num(4), y: num(5))
  mouse(.mouseMoved, p1); mouse(.leftMouseDown, p1)
  for i in 1...12 { let t = Double(i)/12; mouse(.leftMouseDragged, CGPoint(x: p1.x + (p2.x - p1.x)*t, y: p1.y + (p2.y - p1.y)*t)) }
  mouse(.leftMouseUp, p2); out(["ok": true])
case "type":
  need(); guard a.count > 2 else { fail("no text") }
  for ch in a[2...].joined(separator: " ").utf16 {
    var c = ch
    let d = CGEvent(keyboardEventSource: src, virtualKey: 0, keyDown: true); d?.keyboardSetUnicodeString(stringLength: 1, unicodeString: &c); post(d)
    let u = CGEvent(keyboardEventSource: src, virtualKey: 0, keyDown: false); u?.keyboardSetUnicodeString(stringLength: 1, unicodeString: &c); post(u)
  }
  out(["ok": true])
case "key":
  need(); guard a.count > 2 else { fail("no key") }
  var flags: CGEventFlags = []; var code: CGKeyCode? = nil
  for part in a[2].lowercased().split(separator: "+").map(String.init) {
    switch part {
    case "cmd", "command": flags.insert(.maskCommand)
    case "shift": flags.insert(.maskShift)
    case "alt", "option", "opt": flags.insert(.maskAlternate)
    case "ctrl", "control": flags.insert(.maskControl)
    case "fn": flags.insert(.maskSecondaryFn)
    default: code = KEYS[part]
    }
  }
  guard let k = code else { fail("unknown key") }
  let d = CGEvent(keyboardEventSource: src, virtualKey: k, keyDown: true); d?.flags = flags; post(d)
  let u = CGEvent(keyboardEventSource: src, virtualKey: k, keyDown: false); u?.flags = flags; post(u)
  out(["ok": true])
case "scroll":
  need(); mouse(.mouseMoved, CGPoint(x: num(2), y: num(3)))
  let e = CGEvent(scrollWheelEvent2Source: src, units: .pixel, wheelCount: 1, wheel1: Int32(-num(4)), wheel2: 0, wheel3: 0); post(e)
  out(["ok": true])
default:
  fail("unknown command")
}
