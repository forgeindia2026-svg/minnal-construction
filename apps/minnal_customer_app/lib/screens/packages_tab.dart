import 'package:flutter/material.dart';
import 'package:intl/intl.dart';

class PackagesTab extends StatefulWidget {
  final VoidCallback? onRequestQuote;
  const PackagesTab({super.key, this.onRequestQuote});

  @override
  State<PackagesTab> createState() => _PackagesTabState();
}

class _PackagesTabState extends State<PackagesTab> {
  double _sqft = 1500;
  int _pkgIndex = 1;

  @override
  Widget build(BuildContext context) {
    final rates = [1950, 2350, 2850];
    final pkgNames = ['Standard', 'Premium', 'Luxury'];
    final estTotal = (_sqft * rates[_pkgIndex]).round();
    final estFmt = NumberFormat('#,##,###', 'en_IN').format(estTotal);

    final packages = [
      {
        'name': 'STANDARD PACKAGE',
        'price': '₹1,950 / sq.ft',
        'popular': false,
        'items': [
          'JSW or Kamdhenu steel bars',
          'UltraTech or Dalmia cement',
          'Clean vitrified tiles (up to ₹60/sq.ft)',
          'Durable flush doors with aluminium windows',
          'Standard electrical & plumbing materials',
        ],
      },
      {
        'name': 'PREMIUM PACKAGE',
        'price': '₹2,350 / sq.ft',
        'popular': true,
        'items': [
          'Tata Tiscon steel bars',
          'UltraTech or Ramco super-grade cement',
          'Granite or Kajaria branded tiles (up to ₹100/sq.ft)',
          'Teak wood main door',
          'Premium electrical & plumbing materials',
        ],
      },
      {
        'name': 'LUXURY PACKAGE',
        'price': '₹2,850 / sq.ft',
        'popular': false,
        'items': [
          'Tata Tiscon steel',
          'Premium weather-resistant cement',
          'Italian marble & natural wooden flooring',
          'Full teak wood doors',
          'Luxury electrical & plumbing materials',
        ],
      },
    ];

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        // Cost Estimator Card
        Container(
          padding: const EdgeInsets.all(18),
          margin: const EdgeInsets.only(bottom: 18),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(20),
            border: Border.all(color: const Color(0xFFB86628).withValues(alpha: 0.3)),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text('COST CALCULATOR', style: TextStyle(color: Color(0xFFB86628), fontSize: 10, fontWeight: FontWeight.bold, letterSpacing: 1)),
              const SizedBox(height: 4),
              const Text('Estimate Your Home Cost', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
              const SizedBox(height: 12),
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
                            border: Border.all(color: selected ? const Color(0xFF181614) : Colors.black12),
                          ),
                          alignment: Alignment.center,
                          child: Text(
                            pkgNames[i],
                            maxLines: 1,
                            style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: selected ? const Color(0xFFF59E0B) : Colors.black87),
                          ),
                        ),
                      ),
                    ),
                  );
                }),
              ),
              const SizedBox(height: 12),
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
                        Text('₹$estFmt', style: const TextStyle(color: Color(0xFFF59E0B), fontSize: 22, fontWeight: FontWeight.bold)),
                      ],
                    ),
                    if (widget.onRequestQuote != null)
                      FilledButton(
                        onPressed: widget.onRequestQuote,
                        style: FilledButton.styleFrom(backgroundColor: const Color(0xFFB86628)),
                        child: const Text('Get Quote'),
                      ),
                  ],
                ),
              ),
            ],
          ),
        ),

        const Text('Home Construction Packages', style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold)),
        const SizedBox(height: 4),
        const Text(
          'Every package includes 2D & 3D house plans, engineering supervision & daily photo updates.',
          style: TextStyle(fontSize: 12, color: Colors.black54),
        ),
        const SizedBox(height: 14),
        ...packages.map((pkg) {
          final isPop = pkg['popular'] as bool;
          final items = pkg['items'] as List<String>;
          return Container(
            margin: const EdgeInsets.only(bottom: 14),
            padding: const EdgeInsets.all(18),
            decoration: BoxDecoration(
              color: isPop ? const Color(0xFFFAF7F0) : Colors.white,
              borderRadius: BorderRadius.circular(18),
              border: Border.all(color: isPop ? const Color(0xFFB86628) : Colors.black12, width: isPop ? 2 : 1),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(pkg['name'] as String, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13, color: Color(0xFFB86628))),
                    if (isPop)
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                        decoration: BoxDecoration(color: const Color(0xFFB86628), borderRadius: BorderRadius.circular(12)),
                        child: const Text('MOST POPULAR', style: TextStyle(color: Colors.white, fontSize: 10, fontWeight: FontWeight.bold)),
                      ),
                  ],
                ),
                const SizedBox(height: 6),
                Text(pkg['price'] as String, style: const TextStyle(fontSize: 24, fontWeight: FontWeight.bold)),
                const Divider(height: 20),
                ...items.map((it) => Padding(
                      padding: const EdgeInsets.only(bottom: 6),
                      child: Row(
                        children: [
                          const Icon(Icons.check_circle, size: 16, color: Colors.green),
                          const SizedBox(width: 8),
                          Expanded(child: Text(it, style: const TextStyle(fontSize: 13))),
                        ],
                      ),
                    )),
              ],
            ),
          );
        }),
      ],
    );
  }
}
