import AppKit

let source = URL(fileURLWithPath: CommandLine.arguments[1])
let destination = URL(fileURLWithPath: CommandLine.arguments[2])
let bitmap = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: 1024, pixelsHigh: 1024,
    bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false,
    colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: bitmap)
let rect = NSRect(x: 100, y: 100, width: 824, height: 824)
NSBezierPath(roundedRect: rect, xRadius: 180, yRadius: 180).addClip()
NSGraphicsContext.current?.imageInterpolation = .high
NSImage(contentsOf: source)!.draw(in: rect)
try bitmap.representation(using: .png, properties: [:])!.write(to: destination)
