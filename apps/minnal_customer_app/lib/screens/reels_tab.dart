import 'package:flutter/foundation.dart' show kIsWeb;
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:url_launcher/url_launcher.dart';
import 'package:video_player/video_player.dart';
import '../services/customer_api.dart';
import '../widgets/web_video_player.dart';

class ReelsTab extends StatefulWidget {
  final CustomerApiClient api;
  final VoidCallback? onRequestQuote;

  const ReelsTab({super.key, required this.api, this.onRequestQuote});

  @override
  State<ReelsTab> createState() => _ReelsTabState();
}

class _ReelsTabState extends State<ReelsTab> {
  List<dynamic> _reels = [];
  bool _loading = true;
  int _activePage = 0;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() => _loading = true);
    final list = await widget.api.getReels();
    if (mounted) {
      setState(() {
        _reels = list;
        _loading = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_loading) {
      return const Center(child: CircularProgressIndicator(color: Color(0xFFB86628)));
    }

    if (_reels.isEmpty) {
      return Container(
        color: const Color(0xFF181614),
        padding: const EdgeInsets.all(28),
        child: Center(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              const Icon(Icons.video_library_outlined, color: Color(0xFFF59E0B), size: 52),
              const SizedBox(height: 14),
              const Text(
                'No Project Reels Uploaded Yet',
                style: TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.bold),
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: 6),
              const Text(
                'Videos & site walkthroughs uploaded by Minnal Constructions Admin will appear here.',
                style: TextStyle(color: Colors.white70, fontSize: 12),
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: 18),
              FilledButton.icon(
                onPressed: _load,
                icon: const Icon(Icons.refresh, size: 16),
                label: const Text('Refresh'),
                style: FilledButton.styleFrom(backgroundColor: const Color(0xFFF59E0B), foregroundColor: Colors.black),
              ),
            ],
          ),
        ),
      );
    }

    return Container(
      color: Colors.black,
      child: Stack(
        children: [
          PageView.builder(
            scrollDirection: Axis.vertical,
            itemCount: _reels.length,
            onPageChanged: (idx) => setState(() => _activePage = idx),
            itemBuilder: (ctx, idx) {
              final reel = _reels[idx] as Map<String, dynamic>;
              return _ReelPlayerItem(
                api: widget.api,
                reel: reel,
                isActive: idx == _activePage,
                onRequestQuote: widget.onRequestQuote,
              );
            },
          ),
          Positioned(
            top: 12,
            right: 12,
            child: IconButton(
              onPressed: _load,
              style: IconButton.styleFrom(backgroundColor: Colors.black45),
              icon: const Icon(Icons.refresh, color: Colors.white, size: 20),
              tooltip: 'Refresh Reels',
            ),
          ),
        ],
      ),
    );
  }
}

class _ReelPlayerItem extends StatefulWidget {
  final CustomerApiClient api;
  final Map<String, dynamic> reel;
  final bool isActive;
  final VoidCallback? onRequestQuote;

  const _ReelPlayerItem({
    required this.api,
    required this.reel,
    required this.isActive,
    this.onRequestQuote,
  });

  @override
  State<_ReelPlayerItem> createState() => _ReelPlayerItemState();
}

class _ReelPlayerItemState extends State<_ReelPlayerItem> {
  VideoPlayerController? _vc;
  bool _muted = kIsWeb;
  bool _liked = false;
  String? _err;
  late int _likes;

  @override
  void initState() {
    super.initState();
    _likes = (widget.reel['likesCount'] as num?)?.toInt() ?? 0;
    if (!kIsWeb && widget.reel['mediaType'] == 'VIDEO') {
      final url = widget.api.reelMediaUrl(widget.reel['id'].toString());
      final vc = VideoPlayerController.networkUrl(Uri.parse(url));
      _vc = vc;
      vc.setLooping(true);
      vc.initialize().then((_) async {
        await vc.setVolume(_muted ? 0 : 1);
        if (mounted) {
          setState(() {});
          if (widget.isActive) await vc.play();
        }
      }).catchError((e) {
        if (mounted) setState(() => _err = e.toString());
      });
    }
  }

  @override
  void didUpdateWidget(covariant _ReelPlayerItem oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (_vc != null) {
      if (widget.isActive) {
        _vc!.play();
      } else {
        _vc!.pause();
      }
    }
  }

  @override
  void dispose() {
    _vc?.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final reel = widget.reel;
    final mediaType = reel['mediaType']?.toString() ?? 'IMAGE';

    return Stack(
      fit: StackFit.expand,
      children: [
        if (mediaType == 'VIDEO' && kIsWeb)
          WebVideoPlayer(
            url: widget.api.reelMediaUrl(reel['id'].toString()),
            autoPlay: widget.isActive,
            muted: _muted,
            fit: BoxFit.cover,
          )
        else if (mediaType == 'VIDEO' && _vc != null && _vc!.value.isInitialized)
          GestureDetector(
            onTap: () => setState(() => _vc!.value.isPlaying ? _vc!.pause() : _vc!.play()),
            child: Center(
              child: AspectRatio(
                aspectRatio: _vc!.value.aspectRatio,
                child: VideoPlayer(_vc!),
              ),
            ),
          )
        else if (mediaType == 'IMAGE')
          Image.network(widget.api.reelMediaUrl(reel['id'].toString()), fit: BoxFit.cover)
        else if (_err != null)
          Center(
            child: Padding(
              padding: const EdgeInsets.all(24),
              child: Text(_err!, style: const TextStyle(color: Colors.amberAccent), textAlign: TextAlign.center),
            ),
          )
        else
          const Center(child: CircularProgressIndicator(color: Color(0xFFF59E0B))),

        Positioned(
          left: 0,
          right: 0,
          bottom: 0,
          height: 220,
          child: Container(
            decoration: BoxDecoration(
              gradient: LinearGradient(
                colors: [Colors.black.withValues(alpha: 0.88), Colors.transparent],
                begin: Alignment.bottomCenter,
                end: Alignment.topCenter,
              ),
            ),
          ),
        ),

        Positioned(
          right: 12,
          bottom: 24,
          child: Column(
            children: [
              IconButton(
                onPressed: () {
                  if (_liked) return;
                  setState(() {
                    _liked = true;
                    _likes += 1;
                  });
                  widget.api.likeReel(reel['id'].toString());
                },
                icon: Icon(
                  _liked ? Icons.favorite : Icons.favorite_border,
                  color: _liked ? Colors.redAccent : Colors.white,
                  size: 28,
                ),
              ),
              Text('$_likes', style: const TextStyle(color: Colors.white, fontSize: 11, fontWeight: FontWeight.bold)),
              const SizedBox(height: 8),
              IconButton(
                onPressed: () => _openCommentsSheet(context, reel['id'].toString(), reel['title']?.toString() ?? 'Reel'),
                icon: const Icon(Icons.comment_outlined, color: Colors.white, size: 26),
                tooltip: 'Comments',
              ),
              const Text('Comment', style: TextStyle(color: Colors.white, fontSize: 10)),
              const SizedBox(height: 8),
              IconButton(
                onPressed: () => _shareReel(context, reel),
                icon: const Icon(Icons.share_outlined, color: Colors.white, size: 25),
                tooltip: 'Share',
              ),
              const Text('Share', style: TextStyle(color: Colors.white, fontSize: 10)),
              const SizedBox(height: 8),
              IconButton(
                onPressed: () => _downloadReel(context, reel['id'].toString()),
                icon: const Icon(Icons.download_rounded, color: Colors.white, size: 26),
                tooltip: 'Download',
              ),
              const Text('Save', style: TextStyle(color: Colors.white, fontSize: 10)),
              const SizedBox(height: 8),
              if (mediaType == 'VIDEO')
                IconButton(
                  onPressed: () {
                    setState(() {
                      _muted = !_muted;
                      if (!kIsWeb) _vc?.setVolume(_muted ? 0 : 1);
                    });
                  },
                  icon: Icon(_muted ? Icons.volume_off : Icons.volume_up, color: Colors.white, size: 24),
                ),
              const SizedBox(height: 8),
              if (widget.onRequestQuote != null)
                FloatingActionButton.small(
                  heroTag: 'quote-${reel['id']}',
                  backgroundColor: const Color(0xFFF59E0B),
                  foregroundColor: Colors.black,
                  onPressed: widget.onRequestQuote,
                  child: const Icon(Icons.request_quote),
                ),
            ],
          ),
        ),

        Positioned(
          left: 16,
          right: 76,
          bottom: 24,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 3),
                decoration: BoxDecoration(color: const Color(0xFFF59E0B), borderRadius: BorderRadius.circular(12)),
                child: Text(
                  reel['category']?.toString() ?? 'Project',
                  style: const TextStyle(color: Colors.black, fontSize: 10, fontWeight: FontWeight.bold),
                ),
              ),
              const SizedBox(height: 8),
              Text(
                reel['title']?.toString() ?? '',
                style: const TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.bold),
              ),
              if (reel['location'] != null)
                Text(
                  '📍 ${reel['location']}',
                  style: const TextStyle(color: Color(0xFFFCD34D), fontSize: 12, fontWeight: FontWeight.w500),
                ),
              if (reel['caption'] != null) ...[
                const SizedBox(height: 4),
                Text(
                  reel['caption'].toString(),
                  style: const TextStyle(color: Colors.white70, fontSize: 12),
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                ),
              ],
            ],
          ),
        ),
      ],
    );
  }

  void _openCommentsSheet(BuildContext context, String reelId, String title) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.white,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
      ),
      builder: (_) => _CommentsSheet(api: widget.api, reelId: reelId, title: title),
    );
  }

  Future<void> _shareReel(BuildContext context, Map<String, dynamic> reel) async {
    final id = reel['id'].toString();
    final title = reel['title']?.toString() ?? 'Minnal Constructions Reel';
    final url = widget.api.reelMediaUrl(id);
    final text = 'Check out "$title" by Minnal Constructions: $url';
    await Clipboard.setData(ClipboardData(text: text));
    final waUri = Uri.parse('https://wa.me/?text=${Uri.encodeComponent(text)}');
    if (await canLaunchUrl(waUri)) {
      await launchUrl(waUri, mode: LaunchMode.externalApplication);
    } else if (context.mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Reel link copied to clipboard!')),
      );
    }
  }

  Future<void> _downloadReel(BuildContext context, String reelId) async {
    final uri = Uri.parse(widget.api.reelDownloadUrl(reelId));
    await launchUrl(uri, mode: LaunchMode.externalApplication);
    if (context.mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Downloading reel...')),
      );
    }
  }
}

class _CommentsSheet extends StatefulWidget {
  final CustomerApiClient api;
  final String reelId;
  final String title;

  const _CommentsSheet({required this.api, required this.reelId, required this.title});

  @override
  State<_CommentsSheet> createState() => _CommentsSheetState();
}

class _CommentsSheetState extends State<_CommentsSheet> {
  final _nameCtrl = TextEditingController();
  final _msgCtrl = TextEditingController();
  List<dynamic> _comments = [];
  bool _loading = true;
  bool _posting = false;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() => _loading = true);
    final list = await widget.api.getReelComments(widget.reelId);
    if (mounted) {
      setState(() {
        _comments = list;
        _loading = false;
      });
    }
  }

  Future<void> _send() async {
    final text = _msgCtrl.text.trim();
    if (text.isEmpty || _posting) return;
    setState(() => _posting = true);
    try {
      await widget.api.postReelComment(
        widget.reelId,
        _nameCtrl.text.trim().isEmpty ? 'Customer' : _nameCtrl.text.trim(),
        text,
      );
      _msgCtrl.clear();
      await _load();
    } catch (_) {}
    if (mounted) setState(() => _posting = false);
  }

  @override
  void dispose() {
    _nameCtrl.dispose();
    _msgCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final bottom = MediaQuery.of(context).viewInsets.bottom;
    return Padding(
      padding: EdgeInsets.only(bottom: bottom, left: 16, right: 16, top: 14),
      child: SizedBox(
        height: 420,
        child: Column(
          children: [
            Container(
              width: 40,
              height: 4,
              decoration: BoxDecoration(color: Colors.black26, borderRadius: BorderRadius.circular(2)),
            ),
            const SizedBox(height: 10),
            Text('Comments • ${widget.title}', style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
            const Divider(),
            Expanded(
              child: _loading
                  ? const Center(child: CircularProgressIndicator())
                  : _comments.isEmpty
                      ? const Center(child: Text('No comments yet. Be the first to comment!', style: TextStyle(color: Colors.black54)))
                      : ListView.builder(
                          itemCount: _comments.length,
                          itemBuilder: (_, i) {
                            final c = _comments[i] as Map<String, dynamic>;
                            final author = c['authorName']?.toString() ?? 'Guest';
                            return ListTile(
                              dense: true,
                              contentPadding: EdgeInsets.zero,
                              leading: CircleAvatar(
                                radius: 16,
                                backgroundColor: const Color(0xFF181614),
                                child: Text(author.isNotEmpty ? author[0].toUpperCase() : 'G',
                                    style: const TextStyle(color: Color(0xFFFCD34D), fontSize: 12, fontWeight: FontWeight.bold)),
                              ),
                              title: Text(author, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
                              subtitle: Text(c['commentText']?.toString() ?? '', style: const TextStyle(fontSize: 13)),
                            );
                          },
                        ),
            ),
            const SizedBox(height: 8),
            TextField(
              controller: _nameCtrl,
              decoration: const InputDecoration(
                hintText: 'Your Name (optional)',
                isDense: true,
                border: OutlineInputBorder(),
              ),
            ),
            const SizedBox(height: 8),
            Row(
              children: [
                Expanded(
                  child: TextField(
                    controller: _msgCtrl,
                    decoration: const InputDecoration(
                      hintText: 'Write a comment...',
                      isDense: true,
                      border: OutlineInputBorder(),
                    ),
                  ),
                ),
                const SizedBox(width: 8),
                IconButton.filled(
                  style: IconButton.styleFrom(backgroundColor: const Color(0xFF181614), foregroundColor: const Color(0xFFFCD34D)),
                  onPressed: _posting ? null : _send,
                  icon: _posting
                      ? const SizedBox(width: 16, height: 16, child: CircularProgressIndicator(strokeWidth: 2, color: Color(0xFFFCD34D)))
                      : const Icon(Icons.send_rounded),
                ),
              ],
            ),
            const SizedBox(height: 12),
          ],
        ),
      ),
    );
  }
}
