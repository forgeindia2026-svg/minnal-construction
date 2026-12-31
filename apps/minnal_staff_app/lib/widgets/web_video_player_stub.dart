import 'package:flutter/material.dart';

class WebVideoPlayer extends StatelessWidget {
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
  Widget build(BuildContext context) => const SizedBox.shrink();
}
