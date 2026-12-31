import 'dart:async';
import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:url_launcher/url_launcher.dart';
import '../services/customer_api.dart';

class HomeTab extends StatefulWidget {
  final CustomerApiClient api;
  final VoidCallback onNavigateToQuote;
  final VoidCallback onNavigateToPortal;

  const HomeTab({
    super.key,
    required this.api,
    required this.onNavigateToQuote,
    required this.onNavigateToPortal,
  });

  @override
  State<HomeTab> createState() => _HomeTabState();
}

class _HomeTabState extends State<HomeTab> {
  final _pageCtrl = PageController();
  int _slide = 0;
  Timer? _sliderTimer;

  double _sqft = 1500;
  int _pkgIndex = 1; // 0: Standard 1950, 1: Premium 2350, 2: Luxury 2850

  List<dynamic> _services = [];
  List<dynamic> _projects = [];

  final _slides = const [
    {
      'image': 'assets/images/hero-villa.jpg',
      'eyebrow': 'MINNAL CONSTRUCTIONS • CHENNAI',
      'title': 'Building Luxury Homes & Commercial Landmarks',
      'subtitle': '2D & 3D architectural plans, full engineering supervision, and daily photo updates.',
    },
    {
      'image': 'assets/images/project-commercial.jpg',
      'eyebrow': 'TRANSPARENT PRICING • ZERO HIDDEN COSTS',
      'title': 'Turnkey Home Construction Starting ₹1,950 / sq.ft',
      'subtitle': 'Branded Tata Tiscon steel, UltraTech cement, and milestone-based payments.',
    },
    {
      'image': 'assets/images/project-interior.jpg',
      'eyebrow': 'LIVE SITE TRACKING FOR EVERY CLIENT',
      'title': 'Track Your Home Progress Live From Anywhere',
      'subtitle': 'Stage-by-stage updates, daily site photos, and complete payment transparency.',
    },
  ];

  final _showcaseProjects = const [
    {
      'title': 'Aurum Crest Luxury Villa',
      'category': 'Residential',
      'location': 'ECR, Chennai • 4,800 sq.ft',
      'image': 'assets/images/hero-villa.jpg',
    },
    {
      'title': 'Crestline Commercial Tower',
      'category': 'Commercial',
      'location': 'OMR, Chennai • 28,000 sq.ft',
      'image': 'assets/images/project-commercial.jpg',
    },
    {
      'title': 'Veranda Double-Height Residence',
      'category': 'Turnkey',
      'location': 'Boat Club Rd • 3,600 sq.ft',
      'image': 'assets/images/project-interior.jpg',
    },
  ];

  final _testimonials = const [
    {
      'name': 'Raghavan Sundaram',
      'project': '4,200 sq.ft Villa • Adyar',
      'quote': 'Every morning I received site photos and material logs through their portal. Zero hidden costs and handed over 2 weeks ahead of schedule.',
    },
    {
      'name': 'Meenakshi Iyer',
      'project': 'Commercial Showroom • Anna Nagar',
      'quote': 'Their itemized BOQ quotation gave us complete clarity before we signed. Structural quality and finishing exceeded expectations.',
    },
    {
      'name': 'Vikramaditya Nair',
      'project': 'Turnkey Duplex • Coimbatore',
      'quote': 'Working with Minnal felt effortless. Their site engineers handled every inspection and municipal approval smoothly.',
    },
  ];

  final _faqs = const [
    {
      'q': 'What is included in your per sq.ft construction cost?',
      'a': '2D & 3D floor plans, structural engineering, branded steel & cement, brickwork, plastering, flooring, doors/windows, electrical, plumbing, painting, and daily site supervision.',
    },
    {
      'q': 'How do I track my house construction progress?',
      'a': 'Open the Track Site tab and enter your Site Code & Registered Mobile Number to view live stage %, daily site photos, and payment history.',
    },
    {
      'q': 'How are payments structured?',
      'a': 'Payments are linked to construction milestones (Foundation, Plinth, Roof Slab, Brickwork, Plastering, Finishing) with official receipts.',
    },
  ];

  @override
  void initState() {
    super.initState();
    _loadData();
    _sliderTimer = Timer.periodic(const Duration(seconds: 4), (_) {
      if (!mounted || !_pageCtrl.hasClients) return;
      final next = (_slide + 1) % _slides.length;
      _pageCtrl.animateToPage(next, duration: const Duration(milliseconds: 450), curve: Curves.easeInOut);
    });
  }

  @override
  void dispose() {
    _sliderTimer?.cancel();
    _pageCtrl.dispose();
    super.dispose();
  }

  Future<void> _loadData() async {
    final s = await widget.api.getServices();
    final p = await widget.api.getProjects();
    if (mounted) {
      setState(() {
        _services = s;
        _projects = p;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final rates = [1950, 2350, 2850];
    final pkgNames = ['Standard', 'Premium', 'Luxury'];
    final estTotal = (_sqft * rates[_pkgIndex]).round();
    final estFormatted = NumberFormat('#,##,###', 'en_IN').format(estTotal);

    return RefreshIndicator(
      onRefresh: _loadData,
      child: ListView(
        padding: const EdgeInsets.only(bottom: 24),
        children: [
          // Hero Slider
          SizedBox(
            height: 250,
            child: Stack(
              children: [
                PageView.builder(
                  controller: _pageCtrl,
                  onPageChanged: (i) => setState(() => _slide = i),
                  itemCount: _slides.length,
                  itemBuilder: (_, idx) {
                    final s = _slides[idx];
                    return Stack(
                      fit: StackFit.expand,
                      children: [
                        Image.asset(
                          s['image']!,
                          fit: BoxFit.cover,
                          errorBuilder: (_, _, _) => Container(color: const Color(0xFF261F18)),
                        ),
                        Container(
                          decoration: BoxDecoration(
                            gradient: LinearGradient(
                              colors: [
                                const Color(0xFF181614).withValues(alpha: 0.88),
                                const Color(0xFF181614).withValues(alpha: 0.55),
                              ],
                              begin: Alignment.bottomCenter,
                              end: Alignment.topCenter,
                            ),
                          ),
                        ),
                        Padding(
                          padding: const EdgeInsets.fromLTRB(20, 24, 20, 28),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              Text(s['eyebrow']!, style: const TextStyle(color: Color(0xFFF59E0B), fontSize: 10, fontWeight: FontWeight.bold, letterSpacing: 1.2)),
                              const SizedBox(height: 8),
                              Text(s['title']!, style: const TextStyle(color: Colors.white, fontSize: 21, fontWeight: FontWeight.bold, height: 1.2)),
                              const SizedBox(height: 8),
                              Text(s['subtitle']!, style: const TextStyle(color: Colors.white70, fontSize: 12)),
                              const SizedBox(height: 14),
                              Row(
                                children: [
                                  FilledButton(
                                    onPressed: widget.onNavigateToQuote,
                                    style: FilledButton.styleFrom(backgroundColor: const Color(0xFFF59E0B), foregroundColor: Colors.black),
                                    child: const Text('Request Quote', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 12)),
                                  ),
                                  const SizedBox(width: 10),
                                  OutlinedButton(
                                    onPressed: widget.onNavigateToPortal,
                                    style: OutlinedButton.styleFrom(
                                      foregroundColor: Colors.white,
                                      backgroundColor: Colors.black38,
                                      side: const BorderSide(color: Colors.white54),
                                    ),
                                    child: const Text('Track My Site', style: TextStyle(fontSize: 12)),
                                  ),
                                ],
                              ),
                            ],
                          ),
                        ),
                      ],
                    );
                  },
                ),
                Positioned(
                  bottom: 10,
                  left: 0,
                  right: 0,
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: List.generate(
                      _slides.length,
                      (i) => Container(
                        width: _slide == i ? 20 : 7,
                        height: 7,
                        margin: const EdgeInsets.symmetric(horizontal: 3),
                        decoration: BoxDecoration(
                          color: _slide == i ? const Color(0xFFF59E0B) : Colors.white30,
                          borderRadius: BorderRadius.circular(4),
                        ),
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ),

          // Signature Builds — Featured Portfolio (matches Website HomePage)
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 18, 16, 6),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text('SIGNATURE BUILDS', style: TextStyle(color: Color(0xFFB86628), fontSize: 10, fontWeight: FontWeight.bold, letterSpacing: 1.2)),
                const SizedBox(height: 2),
                const Text('Featured Portfolio', style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold)),
                const SizedBox(height: 12),
                SizedBox(
                  height: 200,
                  child: ListView.separated(
                    scrollDirection: Axis.horizontal,
                    itemCount: _showcaseProjects.length,
                    separatorBuilder: (_, _) => const SizedBox(width: 12),
                    itemBuilder: (_, idx) {
                      final proj = _showcaseProjects[idx];
                      return Container(
                        width: 260,
                        decoration: BoxDecoration(
                          borderRadius: BorderRadius.circular(18),
                          color: const Color(0xFF181614),
                        ),
                        clipBehavior: Clip.antiAlias,
                        child: Stack(
                          fit: StackFit.expand,
                          children: [
                            Image.asset(proj['image']!, fit: BoxFit.cover, errorBuilder: (_, _, _) => const SizedBox()),
                            Container(
                              decoration: BoxDecoration(
                                gradient: LinearGradient(
                                  colors: [Colors.black.withValues(alpha: 0.85), Colors.transparent],
                                  begin: Alignment.bottomCenter,
                                  end: Alignment.topCenter,
                                ),
                              ),
                            ),
                            Padding(
                              padding: const EdgeInsets.all(14),
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                mainAxisAlignment: MainAxisAlignment.end,
                                children: [
                                  Container(
                                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                                    decoration: BoxDecoration(color: const Color(0xFFF59E0B), borderRadius: BorderRadius.circular(10)),
                                    child: Text(proj['category']!, style: const TextStyle(fontSize: 10, fontWeight: FontWeight.bold, color: Colors.black)),
                                  ),
                                  const SizedBox(height: 6),
                                  Text(proj['title']!, style: const TextStyle(color: Colors.white, fontSize: 15, fontWeight: FontWeight.bold)),
                                  Text(proj['location']!, style: const TextStyle(color: Colors.white70, fontSize: 11)),
                                ],
                              ),
                            ),
                          ],
                        ),
                      );
                    },
                  ),
                ),
              ],
            ),
          ),

          // Interactive Cost Estimator
          Padding(
            padding: const EdgeInsets.all(16),
            child: Container(
              padding: const EdgeInsets.all(18),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(20),
                border: Border.all(color: const Color(0xFFB86628).withValues(alpha: 0.3)),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text('INSTANT COST ESTIMATOR', style: TextStyle(color: Color(0xFFB86628), fontSize: 10, fontWeight: FontWeight.bold, letterSpacing: 1)),
                  const SizedBox(height: 4),
                  const Text('Estimate Your Home Construction Cost', style: TextStyle(fontSize: 17, fontWeight: FontWeight.bold)),
                  const SizedBox(height: 14),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text('Built-up Area:', style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600)),
                      Text('${_sqft.round()} sq.ft', style: const TextStyle(fontSize: 15, fontWeight: FontWeight.bold, color: Color(0xFFB86628))),
                    ],
                  ),
                  Slider(
                    value: _sqft,
                    min: 600,
                    max: 5000,
                    divisions: 44,
                    activeColor: const Color(0xFFB86628),
                    onChanged: (v) => setState(() => _sqft = v),
                  ),
                  const SizedBox(height: 8),
                  Row(
                    children: List.generate(3, (i) {
                      final selected = _pkgIndex == i;
                      return Expanded(
                        child: Padding(
                          padding: EdgeInsets.only(right: i < 2 ? 6 : 0),
                          child: InkWell(
                            onTap: () => setState(() => _pkgIndex = i),
                            borderRadius: BorderRadius.circular(12),
                            child: Container(
                              padding: const EdgeInsets.symmetric(vertical: 10),
                              decoration: BoxDecoration(
                                color: selected ? const Color(0xFF181614) : const Color(0xFFFAF7F0),
                                borderRadius: BorderRadius.circular(12),
                                border: Border.all(
                                  color: selected ? const Color(0xFF181614) : Colors.black12,
                                ),
                              ),
                              alignment: Alignment.center,
                              child: Text(
                                pkgNames[i],
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: TextStyle(
                                  fontSize: 12,
                                  fontWeight: FontWeight.bold,
                                  color: selected ? const Color(0xFFF59E0B) : Colors.black87,
                                ),
                              ),
                            ),
                          ),
                        ),
                      );
                    }),
                  ),
                  const SizedBox(height: 14),
                  Container(
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(color: const Color(0xFF181614), borderRadius: BorderRadius.circular(14)),
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text('Estimated Budget', style: TextStyle(color: Colors.white60, fontSize: 11)),
                            Text('₹$estFormatted', style: const TextStyle(color: Color(0xFFF59E0B), fontSize: 22, fontWeight: FontWeight.bold)),
                          ],
                        ),
                        FilledButton(
                          onPressed: widget.onNavigateToQuote,
                          style: FilledButton.styleFrom(backgroundColor: const Color(0xFFB86628)),
                          child: const Text('Get Exact Quote'),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),

          // Services (Crisp Luxury Cards — no pale pink Material Card tint)
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text('WHAT WE BUILD', style: TextStyle(color: Color(0xFFB86628), fontSize: 10, fontWeight: FontWeight.bold, letterSpacing: 1.2)),
                const SizedBox(height: 2),
                const Text('Our Construction Services', style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold)),
                const SizedBox(height: 12),
                ...(_services.isNotEmpty
                        ? _services
                        : [
                            {'title': 'Residential Home Construction', 'summary': 'Turnkey villas, duplexes & independent homes with 2D/3D plans.'},
                            {'title': 'Commercial Buildings', 'summary': 'Office complexes, showrooms & retail spaces built to code.'},
                            {'title': 'Interior & Renovation', 'summary': 'Modular kitchens, wardrobes, false ceiling & structural remodelling.'},
                          ])
                    .asMap()
                    .entries
                    .map((entry) {
                  final idx = entry.key;
                  final item = entry.value as Map<String, dynamic>;
                  final icons = [Icons.home_work_outlined, Icons.apartment, Icons.chair_outlined];
                  final colors = [const Color(0xFFB86628), const Color(0xFF1D4ED8), const Color(0xFF047857)];
                  final icon = icons[idx % icons.length];
                  final color = colors[idx % colors.length];
                  return Container(
                    margin: const EdgeInsets.only(bottom: 10),
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(
                      color: Colors.white,
                      borderRadius: BorderRadius.circular(16),
                      border: Border.all(color: Colors.black12),
                    ),
                    child: Row(
                      children: [
                        Container(
                          width: 46,
                          height: 46,
                          decoration: BoxDecoration(
                            color: color.withValues(alpha: 0.12),
                            borderRadius: BorderRadius.circular(12),
                          ),
                          child: Icon(icon, color: color, size: 24),
                        ),
                        const SizedBox(width: 14),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(item['title'] ?? '', style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
                              const SizedBox(height: 3),
                              Text(item['summary'] ?? '', style: const TextStyle(fontSize: 12, color: Colors.black54, height: 1.3)),
                            ],
                          ),
                        ),
                      ],
                    ),
                  );
                }),
              ],
            ),
          ),

          // Portfolio Projects
          if (_projects.isNotEmpty) ...[
            const SizedBox(height: 10),
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text('Featured Portfolio Projects', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                  const SizedBox(height: 10),
                  ..._projects.take(4).map((p) {
                    final proj = p as Map<String, dynamic>;
                    return Card(
                      margin: const EdgeInsets.only(bottom: 10),
                      child: ListTile(
                        title: Text(proj['title'] ?? '', style: const TextStyle(fontWeight: FontWeight.bold)),
                        subtitle: Text('${proj['category'] ?? ''} • ${proj['location'] ?? ''}\n${proj['summary'] ?? ''}', maxLines: 2, overflow: TextOverflow.ellipsis),
                      ),
                    );
                  }),
                ],
              ),
            ),
          ],

          // Client Testimonials (Dark Luxury Horizontal Carousel with 5 Gold Stars)
          const SizedBox(height: 18),
          Container(
            color: const Color(0xFF181614),
            padding: const EdgeInsets.symmetric(vertical: 22),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Padding(
                  padding: EdgeInsets.symmetric(horizontal: 16),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text('CLIENT STORIES', style: TextStyle(color: Color(0xFFF59E0B), fontSize: 10, fontWeight: FontWeight.bold, letterSpacing: 1.2)),
                      SizedBox(height: 2),
                      Text('What Homeowners Say', style: TextStyle(color: Colors.white, fontSize: 20, fontWeight: FontWeight.bold)),
                    ],
                  ),
                ),
                const SizedBox(height: 14),
                SizedBox(
                  height: 185,
                  child: ListView.separated(
                    padding: const EdgeInsets.symmetric(horizontal: 16),
                    scrollDirection: Axis.horizontal,
                    itemCount: _testimonials.length,
                    separatorBuilder: (_, _) => const SizedBox(width: 12),
                    itemBuilder: (_, idx) {
                      final t = _testimonials[idx];
                      return Container(
                        width: 280,
                        padding: const EdgeInsets.all(16),
                        decoration: BoxDecoration(
                          color: Colors.white.withValues(alpha: 0.06),
                          borderRadius: BorderRadius.circular(18),
                          border: Border.all(color: Colors.white12),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Row(
                              children: [
                                Icon(Icons.star, color: Color(0xFFF59E0B), size: 15),
                                Icon(Icons.star, color: Color(0xFFF59E0B), size: 15),
                                Icon(Icons.star, color: Color(0xFFF59E0B), size: 15),
                                Icon(Icons.star, color: Color(0xFFF59E0B), size: 15),
                                Icon(Icons.star, color: Color(0xFFF59E0B), size: 15),
                              ],
                            ),
                            const SizedBox(height: 10),
                            Expanded(
                              child: Text(
                                '"${t['quote']!}"',
                                style: const TextStyle(fontSize: 12, color: Colors.white70, height: 1.4),
                                maxLines: 4,
                                overflow: TextOverflow.ellipsis,
                              ),
                            ),
                            const SizedBox(height: 8),
                            Text(t['name']!, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 13)),
                            Text(t['project']!, style: const TextStyle(fontSize: 11, color: Color(0xFFF59E0B))),
                          ],
                        ),
                      );
                    },
                  ),
                ),
              ],
            ),
          ),

          // FAQ (Clean White Cards)
          const SizedBox(height: 18),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text('COMMON QUESTIONS', style: TextStyle(color: Color(0xFFB86628), fontSize: 10, fontWeight: FontWeight.bold, letterSpacing: 1.2)),
                const SizedBox(height: 2),
                const Text('Frequently Asked Questions', style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold)),
                const SizedBox(height: 10),
                ..._faqs.map((f) => Container(
                      margin: const EdgeInsets.only(bottom: 10),
                      decoration: BoxDecoration(
                        color: Colors.white,
                        borderRadius: BorderRadius.circular(14),
                        border: Border.all(color: Colors.black12),
                      ),
                      child: ExpansionTile(
                        shape: const Border(),
                        leading: const Icon(Icons.help_outline, color: Color(0xFFB86628), size: 20),
                        title: Text(f['q']!, style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600)),
                        children: [
                          Padding(
                            padding: const EdgeInsets.fromLTRB(16, 0, 16, 14),
                            child: Text(f['a']!, style: const TextStyle(fontSize: 12, color: Colors.black87, height: 1.4)),
                          ),
                        ],
                      ),
                    )),
              ],
            ),
          ),

          // 6 Easy Work Steps
          const SizedBox(height: 18),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text('6 EASY WORK STEPS', style: TextStyle(color: Color(0xFFB86628), fontSize: 10, fontWeight: FontWeight.bold, letterSpacing: 1.2)),
                const SizedBox(height: 2),
                const Text('You pay only after work is done and checked', style: TextStyle(fontSize: 19, fontWeight: FontWeight.bold)),
                const SizedBox(height: 4),
                const Text(
                  '6 checked stages with strength tests, pipe photos before plastering, and a 1-year free repair warranty.',
                  style: TextStyle(fontSize: 12, color: Colors.black54),
                ),
                const SizedBox(height: 10),
                Container(
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(16),
                    border: Border.all(color: Colors.black12),
                  ),
                  child: Column(
                    children: [
                      for (final st in const [
                        ['1', 'Planning & Approvals', 'Final house plan & agreement signed', '5%'],
                        ['2', 'Foundation Work', 'Soil check, steel check & concrete test', '13%'],
                        ['3', 'Pillars, Walls & Roof Slab', 'Roof check, strength test & steel list', '34%'],
                        ['4', 'Wiring & Pipe Work', 'Water leak test & photos before plastering', '12%'],
                        ['5', 'Plastering & Waterproofing', '14-day water curing & bathroom leak test', '14%'],
                        ['6', 'Painting, Finishing & Keys', 'Small fixes done, papers given & 1-year warranty', '22%'],
                      ])
                        ListTile(
                          dense: true,
                          leading: CircleAvatar(
                            radius: 13,
                            backgroundColor: const Color(0xFF181614),
                            child: Text(st[0], style: const TextStyle(color: Color(0xFFFCD34D), fontSize: 11, fontWeight: FontWeight.bold)),
                          ),
                          title: Text(st[1], style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
                          subtitle: Text(st[2], style: const TextStyle(fontSize: 11, color: Colors.black54)),
                          trailing: Text('${st[3]} work', style: const TextStyle(color: Color(0xFFB86628), fontSize: 12, fontWeight: FontWeight.bold)),
                        ),
                    ],
                  ),
                ),
              ],
            ),
          ),

          // Local Town Rules & Soil Help
          const SizedBox(height: 18),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16),
            child: Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: Colors.black12),
              ),
              child: const Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('LOCAL TOWN RULES & SOIL HELP', style: TextStyle(color: Color(0xFFB86628), fontSize: 10, fontWeight: FontWeight.bold, letterSpacing: 1.2)),
                  SizedBox(height: 10),
                  Text('Krishnagiri', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
                  Text('Krishnagiri local rules / DTCP approval & hard rock soil check', style: TextStyle(fontSize: 12, color: Colors.black54)),
                  Divider(height: 18),
                  Text('Hosur', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
                  Text('Hosur / SIPCOT area rules & red-soil foundation check', style: TextStyle(fontSize: 12, color: Colors.black54)),
                  Divider(height: 18),
                  Text('Dharmapuri', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
                  Text('DTCP house plan help & borewell / water tank sizing advice', style: TextStyle(fontSize: 12, color: Colors.black54)),
                ],
              ),
            ),
          ),

          // Free Site Visit & Krishnagiri Office
          const SizedBox(height: 18),
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 0, 16, 24),
            child: Container(
              padding: const EdgeInsets.all(18),
              decoration: BoxDecoration(
                color: const Color(0xFF181614),
                borderRadius: BorderRadius.circular(20),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text('FREE SITE VISIT • KRISHNAGIRI OFFICE', style: TextStyle(color: Color(0xFFF59E0B), fontSize: 10, fontWeight: FontWeight.bold, letterSpacing: 1.2)),
                  const SizedBox(height: 6),
                  const Text('Planning to build, design, or repair a home?', style: TextStyle(color: Colors.white, fontSize: 17, fontWeight: FontWeight.bold)),
                  const SizedBox(height: 6),
                  const Text(
                    'Meet Vignesh Sivakumar at 1/94A, Minnal Complex, Near Govt. Women\'s College, Perumal Nagar, Kattiganapalli, Krishnagiri - 635 001',
                    style: TextStyle(color: Colors.white70, fontSize: 12, height: 1.4),
                  ),
                  const SizedBox(height: 12),
                  Row(
                    children: [
                      Expanded(
                        child: FilledButton.icon(
                          onPressed: () => launchUrl(Uri.parse('tel:+919944842629')),
                          style: FilledButton.styleFrom(backgroundColor: const Color(0xFFF59E0B), foregroundColor: Colors.black),
                          icon: const Icon(Icons.call, size: 16),
                          label: const Text('Call +91 99448 42629', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 12)),
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}
