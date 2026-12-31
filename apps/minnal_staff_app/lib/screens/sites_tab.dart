import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../services/api_client.dart';
import 'new_project_page.dart';

class SitesTab extends StatefulWidget {
  final StaffApiClient api;
  const SitesTab({super.key, required this.api});

  @override
  State<SitesTab> createState() => _SitesTabState();
}

class _SitesTabState extends State<SitesTab> {
  List<dynamic> _projects = [];
  bool _loading = true;
  String _search = '';
  String _datePreset = 'All dates';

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

  String _inr(num val) => '\u20B9${NumberFormat('#,##,###', 'en_IN').format(val.round())}';

  List<dynamic> get _filteredProjects {
    final q = _search.trim().toLowerCase();
    final now = DateTime.now();
    return _projects.where((p) {
      final proj = p as Map<String, dynamic>;
      if (q.isNotEmpty) {
        final code = (proj['projectCode'] ?? '').toString().toLowerCase();
        final name = (proj['projectName'] ?? '').toString().toLowerCase();
        final city = (proj['city'] ?? '').toString().toLowerCase();
        if (!code.contains(q) && !name.contains(q) && !city.contains(q)) return false;
      }
      if (_datePreset != 'All dates') {
        final sdRaw = proj['startDate']?.toString() ?? proj['createdAt']?.toString() ?? '';
        final dt = DateTime.tryParse(sdRaw);
        if (dt == null) return false;
        if (_datePreset == 'This month' && (dt.year != now.year || dt.month != now.month)) return false;
        if (_datePreset == 'Last month') {
          final prev = DateTime(now.year, now.month - 1, 1);
          if (dt.year != prev.year || dt.month != prev.month) return false;
        }
        if (_datePreset == 'FY 2026-27' && (dt.isBefore(DateTime(2026, 4, 1)) || dt.isAfter(DateTime(2027, 3, 31)))) {
          return false;
        }
        if (_datePreset == 'FY 2025-26' && (dt.isBefore(DateTime(2025, 4, 1)) || dt.isAfter(DateTime(2026, 3, 31)))) {
          return false;
        }
      }
      return true;
    }).toList();
  }

  Future<void> _openNewProject() async {
    final created = await Navigator.push<bool>(
      context,
      MaterialPageRoute(builder: (_) => NewProjectPage(api: widget.api)),
    );
    if (created == true && mounted) {
      _load();
    }
  }

  Future<void> _openFinanceSheet(Map<String, dynamic> project) async {
    final amountCtrl = TextEditingController();
    final descCtrl = TextEditingController();
    bool isPayment = true;

    await showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.white,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(22))),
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
                decoration: const InputDecoration(labelText: 'Amount (\u20B9) *', border: OutlineInputBorder()),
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
                style: FilledButton.styleFrom(
                  backgroundColor: const Color(0xFF181614),
                  foregroundColor: const Color(0xFFFCD34D),
                  padding: const EdgeInsets.symmetric(vertical: 14),
                ),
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
    final list = _filteredProjects;
    final totalContract = list.fold<double>(
      0,
      (sum, p) => sum + (((p as Map<String, dynamic>)['contractValue'] as num?)?.toDouble() ?? 0),
    );

    return RefreshIndicator(
      onRefresh: _load,
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          if (_loading) const LinearProgressIndicator(),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Text('Projects', style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold)),
              FilledButton.icon(
                onPressed: _openNewProject,
                icon: const Icon(Icons.add, size: 18),
                label: const Text('New', style: TextStyle(fontWeight: FontWeight.bold)),
                style: FilledButton.styleFrom(
                  backgroundColor: const Color(0xFF181614),
                  foregroundColor: const Color(0xFFFCD34D),
                  padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          TextField(
            onChanged: (v) => setState(() => _search = v),
            decoration: InputDecoration(
              hintText: 'Search projects...',
              prefixIcon: const Icon(Icons.search, size: 20),
              filled: true,
              fillColor: Colors.white,
              isDense: true,
              contentPadding: const EdgeInsets.symmetric(vertical: 12),
              border: OutlineInputBorder(
                borderRadius: BorderRadius.circular(12),
                borderSide: const BorderSide(color: Colors.black12),
              ),
              enabledBorder: OutlineInputBorder(
                borderRadius: BorderRadius.circular(12),
                borderSide: const BorderSide(color: Colors.black12),
              ),
            ),
          ),
          const SizedBox(height: 10),
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            child: Row(
              children: ['All dates', 'This month', 'Last month', 'FY 2026-27', 'FY 2025-26'].map((label) {
                final active = _datePreset == label;
                return Padding(
                  padding: const EdgeInsets.only(right: 8),
                  child: ChoiceChip(
                    label: Text(
                      label,
                      style: TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.w600,
                        color: active ? const Color(0xFFFCD34D) : Colors.black87,
                      ),
                    ),
                    selected: active,
                    selectedColor: const Color(0xFF181614),
                    backgroundColor: Colors.white,
                    showCheckmark: false,
                    onSelected: (_) => setState(() => _datePreset = label),
                  ),
                );
              }).toList(),
            ),
          ),
          const SizedBox(height: 14),
          if (list.isEmpty && !_loading)
            Container(
              padding: const EdgeInsets.all(24),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: Colors.black12),
              ),
              child: const Text('No projects match your filter.', textAlign: TextAlign.center, style: TextStyle(color: Colors.black54)),
            )
          else
            ...list.map((p) {
              final proj = p as Map<String, dynamic>;
              final val = (proj['contractValue'] as num?) ?? 0;
              final loc = proj['city']?.toString().trim() ?? proj['siteAddress']?.toString().trim() ?? '';
              final start = proj['startDate']?.toString() ?? '';
              return Container(
                margin: const EdgeInsets.only(bottom: 12),
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(18),
                  border: Border.all(color: Colors.black12),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(
                          proj['projectCode'] ?? '',
                          style: const TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: Color(0xFFB86628)),
                        ),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 3),
                          decoration: BoxDecoration(
                            color: Colors.amber.shade50,
                            borderRadius: BorderRadius.circular(12),
                          ),
                          child: Text(
                            proj['status'] ?? 'Open',
                            style: const TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: Color(0xFF181614)),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 6),
                    Text(proj['projectName'] ?? '', style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
                    if (loc.isNotEmpty || start.isNotEmpty) ...[
                      const SizedBox(height: 4),
                      Text(
                        [if (loc.isNotEmpty) loc, if (start.isNotEmpty) 'Start: $start'].join(' \u2022 '),
                        style: const TextStyle(fontSize: 12, color: Colors.black54),
                      ),
                    ],
                    const Divider(height: 20),
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text('Contract Value', style: TextStyle(fontSize: 11, color: Colors.black54)),
                            Text(_inr(val), style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold, color: Color(0xFF181614))),
                          ],
                        ),
                        FilledButton.icon(
                          onPressed: () => _openFinanceSheet(proj),
                          icon: const Icon(Icons.currency_rupee, size: 15),
                          label: const Text('Payments & Selavu', style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold)),
                          style: FilledButton.styleFrom(
                            backgroundColor: const Color(0xFF181614),
                            foregroundColor: const Color(0xFFFCD34D),
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              );
            }),
          if (list.isNotEmpty)
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
              decoration: BoxDecoration(
                color: const Color(0xFF181614),
                borderRadius: BorderRadius.circular(14),
              ),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text('${list.length} entries', style: const TextStyle(color: Colors.white70, fontSize: 12, fontWeight: FontWeight.bold)),
                  Text('Contract value: ${_inr(totalContract)}',
                      style: const TextStyle(color: Color(0xFFFCD34D), fontSize: 13, fontWeight: FontWeight.bold)),
                ],
              ),
            ),
        ],
      ),
    );
  }
}
