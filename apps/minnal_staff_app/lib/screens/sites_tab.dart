import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../services/api_client.dart';

class SitesTab extends StatefulWidget {
  final StaffApiClient api;
  const SitesTab({super.key, required this.api});

  @override
  State<SitesTab> createState() => _SitesTabState();
}

class _SitesTabState extends State<SitesTab> {
  List<dynamic> _projects = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() => _loading = true);
    try {
      final list = await widget.api.listProjects();
      if (mounted) setState(() => _projects = list);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _openFinanceSheet(Map<String, dynamic> project) async {
    final amountCtrl = TextEditingController();
    final descCtrl = TextEditingController();
    bool isPayment = true;

    await showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setSheetState) => Padding(
          padding: EdgeInsets.fromLTRB(20, 20, 20, MediaQuery.of(ctx).viewInsets.bottom + 20),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Text(project['projectName'] ?? '', style: const TextStyle(fontSize: 17, fontWeight: FontWeight.bold)),
              const SizedBox(height: 12),
              SegmentedButton<bool>(
                segments: const [
                  ButtonSegment(value: true, label: Text('Customer Payment')),
                  ButtonSegment(value: false, label: Text('Site Expense (Selavu)')),
                ],
                selected: {isPayment},
                onSelectionChanged: (s) => setSheetState(() => isPayment = s.first),
              ),
              const SizedBox(height: 12),
              TextField(
                controller: amountCtrl,
                keyboardType: TextInputType.number,
                decoration: const InputDecoration(labelText: 'Amount (₹) *', border: OutlineInputBorder()),
              ),
              const SizedBox(height: 10),
              TextField(
                controller: descCtrl,
                decoration: InputDecoration(
                  labelText: isPayment ? 'Ref / Notes (UPI / Cash)' : 'Expense Details (Cement / Salary) *',
                  border: const OutlineInputBorder(),
                ),
              ),
              const SizedBox(height: 14),
              FilledButton(
                onPressed: () async {
                  final amt = double.tryParse(amountCtrl.text) ?? 0;
                  if (amt <= 0) return;
                  final today = DateFormat('yyyy-MM-dd').format(DateTime.now());
                  if (isPayment) {
                    await widget.api.recordSitePayment(project['id'].toString(), {
                      'paymentDate': today,
                      'amount': amt,
                      'paymentMethod': 'UPI',
                      'referenceNumber': descCtrl.text,
                    });
                  } else {
                    await widget.api.recordSiteExpense(project['id'].toString(), {
                      'expenseDate': today,
                      'category': 'MATERIALS',
                      'description': descCtrl.text.isEmpty ? 'Site Expense' : descCtrl.text,
                      'amount': amt,
                      'paymentMethod': 'CASH',
                    });
                  }
                  if (ctx.mounted) Navigator.pop(ctx);
                  _load();
                },
                style: FilledButton.styleFrom(backgroundColor: const Color(0xFF181614)),
                child: Text(isPayment ? 'Save Payment' : 'Save Expense'),
              ),
            ],
          ),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return RefreshIndicator(
      onRefresh: _load,
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          if (_loading) const LinearProgressIndicator(),
          const Text('Sites & Payments / Selavu', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
          const SizedBox(height: 12),
          ..._projects.map((p) {
            final proj = p as Map<String, dynamic>;
            return Container(
              margin: const EdgeInsets.only(bottom: 14),
              padding: const EdgeInsets.all(18),
              decoration: BoxDecoration(
                gradient: const LinearGradient(colors: [Color(0xFF1B3A2F), Color(0xFF11261F)]),
                borderRadius: BorderRadius.circular(20),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(proj['projectCode'] ?? '', style: const TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: Color(0xFFFCD34D))),
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                        decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(14)),
                        child: Text(proj['status'] ?? '', style: const TextStyle(fontSize: 10, fontWeight: FontWeight.bold, color: Colors.black87)),
                      ),
                    ],
                  ),
                  const SizedBox(height: 6),
                  Text(proj['projectName'] ?? '', style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold, color: Colors.white)),
                  const SizedBox(height: 8),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text('Full Site Value', style: TextStyle(color: Colors.white70, fontSize: 12)),
                      Text('₹${NumberFormat('#,##,###', 'en_IN').format(((proj['contractValue'] as num?) ?? 0).round())}',
                          style: const TextStyle(color: Color(0xFFF59E0B), fontSize: 17, fontWeight: FontWeight.bold)),
                    ],
                  ),
                  const SizedBox(height: 12),
                  SizedBox(
                    width: double.infinity,
                    child: FilledButton.icon(
                      onPressed: () => _openFinanceSheet(proj),
                      icon: const Icon(Icons.currency_rupee, size: 16),
                      label: const Text('Payments & Selavu', style: TextStyle(fontWeight: FontWeight.bold)),
                      style: FilledButton.styleFrom(backgroundColor: const Color(0xFF10B981), foregroundColor: Colors.black),
                    ),
                  ),
                ],
              ),
            );
          }),
        ],
      ),
    );
  }
}
