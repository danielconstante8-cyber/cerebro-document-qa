import Foundation
import PDFKit

func fail(_ message: String) -> Never {
    FileHandle.standardError.write(Data(("Error: " + message + "\n").utf8))
    exit(1)
}

let args = CommandLine.arguments
guard args.count == 3 else { fail("Usage: swift cli/pdf-to-page-text.swift input.pdf new-output.txt") }
let input = URL(fileURLWithPath: args[1]).standardizedFileURL
let output = URL(fileURLWithPath: args[2]).standardizedFileURL
guard input != output, output.pathExtension.lowercased() == "txt" else { fail("Choose a distinct new .txt output.") }
guard !FileManager.default.fileExists(atPath: output.path) else { fail("Output exists; refusing overwrite.") }
guard let sourceSize = (try? FileManager.default.attributesOfItem(atPath: input.path)[.size]) as? NSNumber, sourceSize.int64Value <= 100_000_000 else { fail("Cannot read input size or PDF exceeds 100 MB.") }
guard let doc = PDFDocument(url: input), !doc.isLocked, doc.pageCount > 0, doc.pageCount <= 200 else { fail("Unreadable/locked PDF or page count outside 1–200.") }
let marker = try! NSRegularExpression(pattern: "^\\s*<!--\\s*page\\s*:\\s*\\d{1,5}\\s*-->[ \\t]*$", options: [.anchorsMatchLines,.caseInsensitive])
var chunks = [String](), blank = [Int](), total = 0
for i in 0..<doc.pageCount {
    guard let page = doc.page(at: i) else { fail("Cannot access page \(i+1).") }
    let text = (page.string ?? "").trimmingCharacters(in: .whitespacesAndNewlines)
    if text.isEmpty { blank.append(i+1) }
    guard marker.firstMatch(in: text, range: NSRange(text.startIndex..., in: text)) == nil else { fail("Page \(i+1) contains reserved marker syntax; review manually.") }
    let chunk = "<!-- page: \(i+1) -->\n" + text + "\n"
    total += chunk.utf16.count
    guard total <= 500_000 else { fail("Extracted text exceeds 500,000 browser input limit.") }
    chunks.append(chunk)
}
do {
    try Data(chunks.joined(separator:"\n").utf8).write(to: output, options: .withoutOverwriting)
} catch { fail("Cannot write new output: \(error.localizedDescription)") }
let message = "Extracted \(doc.pageCount) page labels. No OCR. Pages with no extractable text: " + (blank.isEmpty ? "none" : blank.map(String.init).joined(separator:", ")) + ". Review original, scanned or missing text is not recovered.\n"
FileHandle.standardError.write(Data(message.utf8))
