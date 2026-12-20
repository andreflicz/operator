// Operator's ears: macOS's own on-device speech recognition (macOS 26+). op-listen <audio file> [hints.txt] → JSON words
import Foundation
import Speech
import AVFoundation
import CoreMedia

func out(_ o: Any) { let d = try! JSONSerialization.data(withJSONObject: o); FileHandle.standardOutput.write(d) }

@main struct Main {
  static func main() async {
    guard #available(macOS 26.0, *) else { out(["ok": false, "error": "needs macOS 26"]); return }
    do {
      let a = CommandLine.arguments
      guard a.count > 1 else { out(["ok": false, "error": "no file"]); return }
      guard let loc = await SpeechTranscriber.supportedLocale(equivalentTo: Locale(identifier: "en-US")) else { out(["ok": false, "error": "English speech isn't available on this Mac"]); return }
      let t = SpeechTranscriber(locale: loc, transcriptionOptions: [], reportingOptions: [], attributeOptions: [.audioTimeRange])
      if let req = try await AssetInventory.assetInstallationRequest(supporting: [t]) {
        FileHandle.standardError.write("downloading\n".data(using: .utf8)!)
        try await req.downloadAndInstall()
      }
      if a[1] == "--setup" { out(["ok": true]); return }
      let an = SpeechAnalyzer(modules: [t])
      if a.count > 2, let h = try? String(contentsOfFile: a[2], encoding: .utf8) {
        let c = AnalysisContext(); c.contextualStrings[.general] = h.split(separator: "\n").map(String.init); try await an.setContext(c)
      }
      let job = Task { () -> [[String: Any]] in
        var w: [[String: Any]] = []
        for try await r in t.results {
          for run in r.text.runs {
            let s = String(r.text[run.range].characters).trimmingCharacters(in: .whitespacesAndNewlines)
            guard !s.isEmpty, let tr = run.audioTimeRange else { continue }
            let parts = s.split(separator: " ").map(String.init), st = tr.start.seconds, du = tr.duration.seconds
            for (i, p) in parts.enumerated() { w.append(["w": p, "s": ((st + du * Double(i) / Double(parts.count)) * 1000).rounded() / 1000, "e": ((st + du * Double(i + 1) / Double(parts.count)) * 1000).rounded() / 1000]) }
          }
        }
        return w
      }
      let f = try AVAudioFile(forReading: URL(fileURLWithPath: a[1]))
      if let last = try await an.analyzeSequence(from: f) { try await an.finalizeAndFinish(through: last) } else { await an.cancelAndFinishNow() }
      out(["ok": true, "words": try await job.value])
    } catch { out(["ok": false, "error": String(describing: error)]) }
  }
}
