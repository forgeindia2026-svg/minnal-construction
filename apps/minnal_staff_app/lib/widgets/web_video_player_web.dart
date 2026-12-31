import 'dart:ui_web' as ui_web;
import 'package:flutter/material.dart';
import 'package:web/web.dart' as web;

class WebVideoPlayer extends StatefulWidget {
  final String url;
  final bool autoPlay;
  final bool muted;
  final bool showControls;
  final BoxFit fit;

  const WebVideoPlayer({
    super.key,
    required this.url,
    this.autoPlay = true,
    this.muted = true,
    this.showControls = false,
    this.fit = BoxFit.cover,
  });

  @override
  State<WebVideoPlayer> createState() => _WebVideoPlayerState();
}

class _WebVideoPlayerState extends State<WebVideoPlayer> {
  static int _counter = 0;
  late final String _viewType;
  web.HTMLVideoElement? _video;

  @override
  void initState() {
    super.initState();
    _viewType = 'minnal-staff-web-video-${_counter++}';
    ui_web.platformViewRegistry.registerViewFactory(_viewType, (int viewId) {
      final v = web.document.createElement('video') as web.HTMLVideoElement;
      v.src = widget.url;
      v.autoplay = widget.autoPlay;
      v.loop = true;
      v.muted = widget.muted;
      v.playsInline = true;
      v.controls = widget.showControls;
      v.preload = 'metadata';
      v.style.width = '100%';
      v.style.height = '100%';
      v.style.objectFit = widget.fit == BoxFit.contain ? 'contain' : 'cover';
      v.style.backgroundColor = '#000000';
      _video = v;
      if (widget.autoPlay) {
        v.play();
      }
      return v;
    });
  }

  @override
  void didUpdateWidget(covariant WebVideoPlayer oldWidget) {
    super.didUpdateWidget(oldWidget);
    final v = _video;
    if (v == null) return;
    if (oldWidget.muted != widget.muted) {
      v.muted = widget.muted;
    }
    if (oldWidget.autoPlay != widget.autoPlay) {
      if (widget.autoPlay) {
        v.play();
      } else {
        v.pause();
      }
    }
  }

  @override
  void dispose() {
    _video?.pause();
    _video?.src = '';
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return HtmlElementView(viewType: _viewType);
  }
}
