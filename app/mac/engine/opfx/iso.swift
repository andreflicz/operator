import AVFoundation
import AudioToolbox
// usage: iso in.wav out.wav mix(0-100) kind(0=high quality voice)  offline only, no microphone; output is 4440 samples late at 48k
let a=CommandLine.arguments
let f=try AVAudioFile(forReading:URL(fileURLWithPath:a[1])); let fmt=f.processingFormat
let e=AVAudioEngine(), p=AVAudioPlayerNode()
let d=AudioComponentDescription(componentType:kAudioUnitType_Effect,componentSubType:0x766f6973,componentManufacturer:kAudioUnitManufacturer_Apple,componentFlags:0,componentFlagsMask:0)
let u=AVAudioUnitEffect(audioComponentDescription:d)
try e.enableManualRenderingMode(.offline,format:fmt,maximumFrameCount:4096)
e.attach(p); e.attach(u); e.connect(p,to:u,format:fmt); e.connect(u,to:e.mainMixerNode,format:fmt)
AudioUnitSetParameter(u.audioUnit,0,kAudioUnitScope_Global,0,Float(a[3])!,0)
AudioUnitSetParameter(u.audioUnit,1,kAudioUnitScope_Global,0,Float(a[4])!,0)
try e.start(); p.scheduleFile(f,at:nil); p.play()
let out=try AVAudioFile(forWriting:URL(fileURLWithPath:a[2]),settings:[AVFormatIDKey:kAudioFormatLinearPCM,AVSampleRateKey:fmt.sampleRate,AVNumberOfChannelsKey:fmt.channelCount,AVLinearPCMBitDepthKey:32,AVLinearPCMIsFloatKey:true])
let b=AVAudioPCMBuffer(pcmFormat:e.manualRenderingFormat,frameCapacity:4096)!
let total=f.length+48000
while e.manualRenderingSampleTime<total { let n=AVAudioFrameCount(min(4096,total-e.manualRenderingSampleTime)); let s=try e.renderOffline(n,to:b); if s == .success { try out.write(from:b) } else { print("status",s.rawValue); break } }
