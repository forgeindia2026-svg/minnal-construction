import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:url_launcher/url_launcher.dart';
import 'package:webview_flutter/webview_flutter.dart';
import 'screens/home_tab.dart';
import 'screens/packages_tab.dart';
import 'screens/portal_tab.dart';
import 'screens/quote_tab.dart';
import 'screens/reels_tab.dart';
import 'services/customer_api.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final api = CustomerApiClient();
  await api.init();
  final prefs = await SharedPreferences.getInstance();
  final savedWebUrl = prefs.getString('cust_web_url') ?? 'http://10.0.2.2:5175';
  runApp(MinnalCustomerApp(api: api, initialWebUrl: savedWebUrl, enableWebView: false));
}

class MinnalCustomerApp extends StatefulWidget {
  final CustomerApiClient api;
  final String initialWebUrl;
  final bool enableWebView;

  const MinnalCustomerApp({
    super.key,
    required this.api,
    this.initialWebUrl = 'http://10.0.2.2:5175',
    this.enableWebView = true,
  });

  @override
  State<MinnalCustomerApp> createState() => _MinnalCustomerAppState();
}

class _MinnalCustomerAppState extends State<MinnalCustomerApp> {
  late String _webUrl;
  WebViewController? _webController;
  int _progress = 0;
  bool _hasError = false;
  int _fallbackTab = 0;
  final List<int> _tabHistory = [0];
  List<dynamic> _alerts = [];

  void _selectTab(int idx) {
    setState(() {
      _fallbackTab = idx;
      if (_tabHistory.isEmpty || _tabHistory.last != idx) {
        _tabHistory.add(idx);
      }
    });
  }

  Future<void> _handleBack(BuildContext navCtx) async {
    final nav = Navigator.of(navCtx);
    if (nav.canPop()) {
      nav.pop();
      return;
    }
    if (_tabHistory.length > 1) {
      setState(() {
        _tabHistory.removeLast();
        _fallbackTab = _tabHistory.last;
      });
      return;
    }
    final shouldExit = await showDialog<bool>(
      context: navCtx,
      builder: (ctx) => AlertDialog(
        backgroundColor: Colors.white,
        title: const Text('Exit App?', style: TextStyle(fontWeight: FontWeight.bold)),
        content: const Text('Are you sure you want to exit Minnal Constructions?'),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx, false), child: const Text('Stay')),
          FilledButton(
            style: FilledButton.styleFrom(backgroundColor: const Color(0xFF181614), foregroundColor: const Color(0xFFFCD34D)),
            onPressed: () => Navigator.pop(ctx, true),
            child: const Text('Exit'),
          ),
        ],
      ),
    );
    if (shouldExit == true) {
      SystemNavigator.pop();
    }
  }

  @override
  void initState() {
    super.initState();
    _webUrl = widget.initialWebUrl;
    if (widget.enableWebView && !kIsWeb && defaultTargetPlatform == TargetPlatform.android) {
      _initWebView(_webUrl);
    }
    _loadAlerts();
  }

  Future<void> _loadAlerts() async {
    final prefs = await SharedPreferences.getInstance();
    final phone = prefs.getString('cust_last_phone') ?? '';
    if (phone.trim().isEmpty) return;
    final list = await widget.api.getNotifications(phone);
    if (mounted) setState(() => _alerts = list);
  }

  Future<void> _openAlertsSheet() async {
    await _loadAlerts();
    if (!mounted) return;
    final prefs = await SharedPreferences.getInstance();
    final phone = prefs.getString('cust_last_phone') ?? '';
    if (!mounted) return;
    await showModalBottomSheet(
      context: context,
      backgroundColor: Colors.white,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(20))),
      builder: (ctx) => Padding(
        padding: const EdgeInsets.all(16),
        child: SizedBox(
          height: 380,
          child: Column(
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text('Site Alerts & Notifications', style: TextStyle(fontSize: 17, fontWeight: FontWeight.bold)),
                  if (_alerts.isNotEmpty && phone.isNotEmpty)
                    TextButton(
                      onPressed: () async {
                        await widget.api.markNotificationsRead(phone);
                        await _loadAlerts();
                        if (ctx.mounted) Navigator.pop(ctx);
                      },
                      child: const Text('Mark all read'),
                    ),
                ],
              ),
              const Divider(),
              Expanded(
                child: phone.isEmpty
                    ? const Center(
                        child: Text(
                          'Enter your Mobile Number in My Site tab to receive live Morning & Evening alerts.',
                          textAlign: TextAlign.center,
                          style: TextStyle(color: Colors.black54),
                        ),
                      )
                    : _alerts.isEmpty
                        ? const Center(child: Text('No alerts yet.', style: TextStyle(color: Colors.black54)))
                        : ListView.builder(
                            itemCount: _alerts.length,
                            itemBuilder: (_, i) {
                              final a = _alerts[i] as Map<String, dynamic>;
                              final unread = a['read'] == false;
                              final type = a['alertType']?.toString() ?? '';
                              return ListTile(
                                leading: CircleAvatar(
                                  backgroundColor: unread ? const Color(0xFF181614) : Colors.grey.shade200,
                                  child: Icon(
                                    type == 'EVENING_PROOF' ? Icons.nights_stay : Icons.wb_sunny,
                                    color: const Color(0xFFF59E0B),
                                    size: 18,
                                  ),
                                ),
                                title: Text(a['title']?.toString() ?? '',
                                    style: TextStyle(fontWeight: unread ? FontWeight.bold : FontWeight.w500, fontSize: 14)),
                                subtitle: Text(a['message']?.toString() ?? '', style: const TextStyle(fontSize: 12)),
                              );
                            },
                          ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  void _initWebView(String url) {
    final controller = WebViewController()
      ..setJavaScriptMode(JavaScriptMode.unrestricted)
      ..setBackgroundColor(const Color(0xFF181614))
      ..setNavigationDelegate(
        NavigationDelegate(
          onProgress: (p) {
            if (mounted) setState(() => _progress = p);
          },
          onPageStarted: (_) {
            if (mounted) setState(() => _hasError = false);
          },
          onWebResourceError: (_) {
            if (mounted) setState(() => _hasError = true);
          },
        ),
      )
      ..loadRequest(Uri.parse(url));
    _webController = controller;
  }

  Future<void> _changeUrlDialog() async {
    final ctrl = TextEditingController(text: _webUrl);
    final updated = await showDialog<String>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Website URL'),
        content: TextField(
          controller: ctrl,
          decoration: const InputDecoration(
            hintText: 'http://192.168.0.144:5175',
            helperText: 'Emulator: 10.0.2.2:5175 | Phone Wi-Fi: 192.168.0.144:5175',
            helperMaxLines: 2,
          ),
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Cancel')),
          FilledButton(onPressed: () => Navigator.pop(ctx, ctrl.text.trim()), child: const Text('Load')),
        ],
      ),
    );
    if (updated != null && updated.isNotEmpty) {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString('cust_web_url', updated);
      setState(() {
        _webUrl = updated;
        _hasError = false;
      });
      _webController?.loadRequest(Uri.parse(updated));
    }
  }

  @override
  Widget build(BuildContext context) {
    final isAndroidWebView = !kIsWeb && defaultTargetPlatform == TargetPlatform.android && _webController != null;

    return MaterialApp(
      title: 'Minnal Constructions',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(seedColor: const Color(0xFFB86628)),
        scaffoldBackgroundColor: const Color(0xFFF3EFE8),
        useMaterial3: true,
      ),
      home: isAndroidWebView
          ? PopScope(
              canPop: false,
              onPopInvokedWithResult: (didPop, _) async {
                if (didPop) return;
                if (await _webController!.canGoBack()) {
                  await _webController!.goBack();
                }
              },
              child: Scaffold(
                backgroundColor: const Color(0xFF181614),
                body: SafeArea(
                  child: Stack(
                    children: [
                      if (!_hasError)
                        WebViewWidget(controller: _webController!)
                      else
                        Center(
                          child: Padding(
                            padding: const EdgeInsets.all(24),
                            child: Column(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                const Icon(Icons.wifi_off, color: Color(0xFFF59E0B), size: 48),
                                const SizedBox(height: 12),
                                const Text('Could not connect to Customer Website',
                                    style: TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.bold),
                                    textAlign: TextAlign.center),
                                const SizedBox(height: 6),
                                Text(_webUrl, style: const TextStyle(color: Colors.white60, fontSize: 12)),
                                const SizedBox(height: 16),
                                Row(
                                  mainAxisAlignment: MainAxisAlignment.center,
                                  children: [
                                    FilledButton(
                                      onPressed: () {
                                        setState(() => _hasError = false);
                                        _webController!.reload();
                                      },
                                      style: FilledButton.styleFrom(backgroundColor: const Color(0xFFF59E0B), foregroundColor: Colors.black),
                                      child: const Text('Retry'),
                                    ),
                                    const SizedBox(width: 10),
                                    OutlinedButton(
                                      onPressed: _changeUrlDialog,
                                      style: OutlinedButton.styleFrom(foregroundColor: Colors.white),
                                      child: const Text('Set URL'),
                                    ),
                                  ],
                                ),
                              ],
                            ),
                          ),
                        ),
                      if (_progress < 100 && !_hasError)
                        LinearProgressIndicator(
                          value: _progress / 100.0,
                          color: const Color(0xFFF59E0B),
                          backgroundColor: Colors.black26,
                          minHeight: 3,
                        ),
                    ],
                  ),
                ),
                floatingActionButton: GestureDetector(
                  onLongPress: _changeUrlDialog,
                  child: const SizedBox(width: 24, height: 24),
                ),
              ),
            )
          : Scaffold(
              appBar: AppBar(
                backgroundColor: const Color(0xFF181614),
                foregroundColor: Colors.white,
                title: Row(
                  children: [
                    ClipRRect(
                      borderRadius: BorderRadius.circular(8),
                      child: Image.asset('assets/images/minnal-logo.jpg', height: 32, width: 32, fit: BoxFit.cover),
                    ),
                    const SizedBox(width: 10),
                    const Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text('Minnal Constructions', style: TextStyle(fontSize: 15, fontWeight: FontWeight.bold)),
                        Text('STRIKING EXCELLENCE IN CONSTRUCTION', style: TextStyle(fontSize: 9, color: Color(0xFFF59E0B))),
                      ],
                    ),
                  ],
                ),
                actions: [
                  Stack(
                    alignment: Alignment.center,
                    children: [
                      IconButton(
                        tooltip: 'Site Alerts',
                        onPressed: _openAlertsSheet,
                        icon: const Icon(Icons.notifications_outlined, color: Color(0xFFFCD34D)),
                      ),
                      if (_alerts.any((a) => (a as Map<String, dynamic>)['read'] == false))
                        Positioned(
                          right: 8,
                          top: 8,
                          child: Container(
                            width: 9,
                            height: 9,
                            decoration: const BoxDecoration(color: Colors.redAccent, shape: BoxShape.circle),
                          ),
                        ),
                    ],
                  ),
                  Padding(
                    padding: const EdgeInsets.only(right: 10),
                    child: FilledButton.icon(
                      onPressed: () => launchUrl(Uri.parse('tel:+919876543210')),
                      icon: const Icon(Icons.call, size: 14),
                      label: const Text('Call', style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold)),
                      style: FilledButton.styleFrom(
                        backgroundColor: const Color(0xFFF59E0B),
                        foregroundColor: Colors.black,
                        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                      ),
                    ),
                  ),
                ],
              ),
              body: PopScope(
                canPop: false,
                onPopInvokedWithResult: (didPop, _) {
                  if (!didPop) _handleBack(context);
                },
                child: Stack(
                  children: [
                    IndexedStack(
                      index: _fallbackTab,
                      children: [
                        HomeTab(
                          api: widget.api,
                          onNavigateToQuote: () => _selectTab(4),
                          onNavigateToPortal: () => _selectTab(3),
                        ),
                        ReelsTab(api: widget.api, onRequestQuote: () => _selectTab(4)),
                        PackagesTab(onRequestQuote: () => _selectTab(4)),
                        PortalTab(api: widget.api),
                        QuoteTab(api: widget.api),
                      ],
                    ),
                    Positioned(
                      left: 0,
                      top: 0,
                      bottom: 0,
                      width: 24,
                      child: GestureDetector(
                        behavior: HitTestBehavior.translucent,
                        onHorizontalDragEnd: (details) {
                          if ((details.primaryVelocity ?? 0) > 250) {
                            _handleBack(context);
                          }
                        },
                      ),
                    ),
                  ],
                ),
              ),
              bottomNavigationBar: Container(
                decoration: const BoxDecoration(
                  color: Colors.white,
                  border: Border(top: BorderSide(color: Colors.black12)),
                ),
                child: NavigationBar(
                  backgroundColor: Colors.white,
                  indicatorColor: const Color(0xFFF59E0B).withValues(alpha: 0.22),
                  selectedIndex: _fallbackTab,
                  onDestinationSelected: _selectTab,
                  destinations: const [
                    NavigationDestination(icon: Icon(Icons.home_outlined), selectedIcon: Icon(Icons.home, color: Color(0xFFB86628)), label: 'Home'),
                    NavigationDestination(icon: Icon(Icons.play_circle_outline), selectedIcon: Icon(Icons.play_circle, color: Color(0xFFB86628)), label: 'Reels'),
                    NavigationDestination(icon: Icon(Icons.layers_outlined), selectedIcon: Icon(Icons.layers, color: Color(0xFFB86628)), label: 'Packages'),
                    NavigationDestination(icon: Icon(Icons.track_changes), selectedIcon: Icon(Icons.track_changes, color: Color(0xFFB86628)), label: 'My Site'),
                    NavigationDestination(icon: Icon(Icons.request_quote_outlined), selectedIcon: Icon(Icons.request_quote, color: Color(0xFFB86628)), label: 'Quote'),
                  ],
                ),
              ),
            ),
    );
  }
}
