import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../services/customer_api.dart';

class PortalTab extends StatefulWidget {
  final CustomerApiClient api;
  const PortalTab({super.key, required this.api});

  @override
  State<PortalTab> createState() => _PortalTabState();
}

class _PortalTabState extends State<PortalTab> {
  final _phoneCtrl = TextEditingController();
  Map<String, dynamic>? _portal;
  bool _loading = false;
  String? _error;
  DateTime? _filterDate;
  bool _showAllStages = false;

  @override
  void initState() {
    super.initState();
    _loadSaved();
  }

  Future<void> _loadSaved() async {
    final prefs = await SharedPreferences.getInstance();
    final savedPhone = prefs.getString('cust_last_phone');
    if (savedPhone != null && savedPhone.isNotEmpty) {
      _phoneCtrl.text = savedPhone;
      _lookup();
    }
  }

  Future<void> _lookup() async {
    if (_phoneCtrl.text.trim().isEmpty) return;
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final data = await widget.api.lookupPortal(phone: _phoneCtrl.text);
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString('cust_last_phone', _phoneCtrl.text.trim());
      if (mounted) setState(() => _portal = data);
    } catch (e) {
      if (mounted) setState(() => _error = e.toString().replaceFirst('Exception: ', ''));
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  String _inr(dynamic val) {
    final n = (val is num) ? val.toDouble() : double.tryParse('$val') ?? 0;
    return '₹${NumberFormat('#,##,###', 'en_IN').format(n.round())}';
  }

  @override
  Widget build(BuildContext context) {
    final p = _portal;
    if (p == null) {
      return ListView(
        padding: const EdgeInsets.all(20),
        children: [
          Container(
            padding: const EdgeInsets.all(22),
            decoration: BoxDecoration(
              color: const Color(0xFF181614),
              borderRadius: BorderRadius.circular(22),
            ),
            child: const Column(
              children: [
                Icon(Icons.apartment, color: Color(0xFFF59E0B), size: 42),
                SizedBox(height: 10),
                Text('Track Your Home Construction',
                    style: TextStyle(color: Colors.white, fontSize: 19, fontWeight: FontWeight.bold),
                    textAlign: TextAlign.center),
                SizedBox(height: 6),
                Text(
                  'Enter your Registered Mobile Number to view live stage progress, site photos & payments.',
                  style: TextStyle(color: Colors.white70, fontSize: 12),
                  textAlign: TextAlign.center,
                ),
              ],
            ),
          ),
          const SizedBox(height: 18),
          Container(
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(20),
              border: Border.all(color: Colors.black12),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                if (_error != null)
                  Container(
                    padding: const EdgeInsets.all(10),
                    margin: const EdgeInsets.only(bottom: 12),
                    decoration: BoxDecoration(color: Colors.red.shade50, borderRadius: BorderRadius.circular(10)),
                    child: Text(_error!, style: TextStyle(color: Colors.red.shade800, fontSize: 12)),
                  ),
                TextField(
                  controller: _phoneCtrl,
                  keyboardType: TextInputType.phone,
                  decoration: const InputDecoration(
                    labelText: 'Registered Mobile Number',
                    hintText: 'e.g. 9876543210',
                    prefixIcon: Icon(Icons.phone_android, color: Color(0xFFB86628)),
                    border: OutlineInputBorder(),
                  ),
                ),
                const SizedBox(height: 16),
                FilledButton.icon(
                  onPressed: _loading ? null : _lookup,
                  icon: const Icon(Icons.search),
                  label: Text(_loading ? 'Loading...' : 'View My House Progress'),
                  style: FilledButton.styleFrom(
                    backgroundColor: const Color(0xFF181614),
                    foregroundColor: const Color(0xFFFCD34D),
                    padding: const EdgeInsets.symmetric(vertical: 14),
                  ),
                ),
              ],
            ),
          ),
        ],
      );
    }

    final stages = (p['stages'] as List<dynamic>?) ?? [];
    final payments = (p['payments'] as List<dynamic>?) ?? [];
    final updates = (p['dailyUpdates'] as List<dynamic>?) ?? [];
    final pct = (p['overallProgressPercent'] as num?)?.toInt() ?? 0;

    return RefreshIndicator(
      onRefresh: _lookup,
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Container(
            padding: const EdgeInsets.all(18),
            decoration: BoxDecoration(color: const Color(0xFF181614), borderRadius: BorderRadius.circular(20)),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(p['projectCode'] ?? '', style: const TextStyle(color: Color(0xFFF59E0B), fontWeight: FontWeight.bold)),
                    TextButton(
                      onPressed: () async {
                        final prefs = await SharedPreferences.getInstance();
                        await prefs.remove('cust_last_phone');
                        if (mounted) {
                          setState(() {
                            _portal = null;
                            _filterDate = null;
                          });
                        }
                      },
                      child: const Text('Switch Site', style: TextStyle(color: Colors.white70, fontSize: 12)),
                    ),
                  ],
                ),
                Text(p['projectName'] ?? '', style: const TextStyle(color: Colors.white, fontSize: 20, fontWeight: FontWeight.bold)),
                Text('Client: ${p['customerName'] ?? ''}', style: const TextStyle(color: Colors.white70, fontSize: 13)),
                const SizedBox(height: 14),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Text('Overall Progress', style: TextStyle(color: Colors.white70, fontSize: 12)),
                    Text('$pct%', style: const TextStyle(color: Color(0xFFF59E0B), fontWeight: FontWeight.bold)),
                  ],
                ),
                const SizedBox(height: 6),
                LinearProgressIndicator(
                  value: pct / 100.0,
                  backgroundColor: Colors.white12,
                  color: const Color(0xFFF59E0B),
                  minHeight: 8,
                  borderRadius: BorderRadius.circular(8),
                ),
              ],
            ),
          ),
          const SizedBox(height: 14),
          Row(
            children: [
              _payBox('Total Value', _inr(p['contractValue']), Colors.blueGrey),
              const SizedBox(width: 8),
              _payBox('Paid', _inr(p['totalPaidByCustomer']), Colors.green),
              const SizedBox(width: 8),
              _payBox('Balance', _inr(p['balancePending']), Colors.orange),
            ],
          ),
          const SizedBox(height: 18),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Expanded(
                child: Text('Daily Site Updates & Photos', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
              ),
              OutlinedButton.icon(
                onPressed: () async {
                  final picked = await showDatePicker(
                    context: context,
                    initialDate: _filterDate ?? DateTime.now(),
                    firstDate: DateTime(2024),
                    lastDate: DateTime.now().add(const Duration(days: 1)),
                  );
                  if (picked != null) setState(() => _filterDate = picked);
                },
                icon: const Icon(Icons.calendar_today, size: 15),
                label: Text(_filterDate != null ? DateFormat('yyyy-MM-dd').format(_filterDate!) : 'All Days'),
              ),
              if (_filterDate != null)
                IconButton(
                  icon: const Icon(Icons.close, size: 18),
                  onPressed: () => setState(() => _filterDate = null),
                ),
            ],
          ),
          const SizedBox(height: 8),
          Builder(builder: (_) {
            final filterStr = _filterDate != null ? DateFormat('yyyy-MM-dd').format(_filterDate!) : null;
            final shownUpdates = filterStr == null
                ? updates
                : updates.where((u) => (u as Map<String, dynamic>)['reportDate']?.toString() == filterStr).toList();
            if (shownUpdates.isEmpty) {
              return Card(
                color: Colors.white,
                child: Padding(
                  padding: const EdgeInsets.all(16),
                  child: Text(filterStr != null ? 'No site updates on $filterStr.' : 'Daily morning & evening site updates will appear here.'),
                ),
              );
            }
            return Column(
              children: shownUpdates.map((u) {
                final upd = u as Map<String, dynamic>;
                final photos = (upd['photos'] as List<dynamic>?) ?? [];
                return Card(
                  margin: const EdgeInsets.only(bottom: 10),
                  color: Colors.white,
                  child: Padding(
                    padding: const EdgeInsets.all(14),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Text('${upd['reportDate']}',
                                style: const TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: Color(0xFFB86628))),
                            Container(
                              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                              decoration: BoxDecoration(color: Colors.amber.shade50, borderRadius: BorderRadius.circular(10)),
                              child: Text('👷 ${upd['workforceCount']} Workers',
                                  style: const TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: Color(0xFF181614))),
                            ),
                          ],
                        ),
                        const SizedBox(height: 6),
                        Text(upd['workSummary'] ?? '', style: const TextStyle(fontSize: 14)),
                        if (photos.isNotEmpty) ...[
                          const SizedBox(height: 10),
                          SizedBox(
                            height: 125,
                            child: ListView.separated(
                              scrollDirection: Axis.horizontal,
                              itemCount: photos.length,
                              separatorBuilder: (_, _) => const SizedBox(width: 8),
                              itemBuilder: (_, idx) {
                                final ph = photos[idx] as Map<String, dynamic>;
                                final cap = ph['caption']?.toString() ?? '';
                                final url = widget.api.photoUrl(ph['id'].toString());
                                return GestureDetector(
                                  onTap: () {
                                    showDialog(
                                      context: context,
                                      builder: (_) => Dialog(
                                        backgroundColor: Colors.black,
                                        child: Column(
                                          mainAxisSize: MainAxisSize.min,
                                          children: [
                                            Image.network(url, fit: BoxFit.contain),
                                            if (cap.isNotEmpty)
                                              Padding(
                                                padding: const EdgeInsets.all(10),
                                                child: Text(cap, style: const TextStyle(color: Colors.white)),
                                              ),
                                          ],
                                        ),
                                      ),
                                    );
                                  },
                                  child: Stack(
                                    children: [
                                      ClipRRect(
                                        borderRadius: BorderRadius.circular(10),
                                        child: Image.network(url, width: 160, height: 125, fit: BoxFit.cover),
                                      ),
                                      if (cap.isNotEmpty)
                                        Positioned(
                                          left: 6,
                                          right: 6,
                                          bottom: 6,
                                          child: Container(
                                            padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                                            decoration: BoxDecoration(color: Colors.black54, borderRadius: BorderRadius.circular(6)),
                                            child: Text(cap,
                                                maxLines: 1,
                                                overflow: TextOverflow.ellipsis,
                                                style: const TextStyle(color: Colors.white, fontSize: 10)),
                                          ),
                                        ),
                                    ],
                                  ),
                                );
                              },
                            ),
                          ),
                        ],
                      ],
                    ),
                  ),
                );
              }).toList(),
            );
          }),
          const SizedBox(height: 16),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Text('Work Stages', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
              if (stages.length > 1)
                TextButton(
                  onPressed: () => setState(() => _showAllStages = !_showAllStages),
                  child: Text(_showAllStages ? 'Show Less ▲' : 'View All ${stages.length} Stages ▼',
                      style: const TextStyle(color: Color(0xFFB86628), fontWeight: FontWeight.bold, fontSize: 12)),
                ),
            ],
          ),
          const SizedBox(height: 6),
          if (stages.isEmpty)
            const Card(color: Colors.white, child: Padding(padding: EdgeInsets.all(16), child: Text('Work stages will appear soon.')))
          else
            ...((() {
              if (_showAllStages) return stages;
              final active = stages.firstWhere(
                (s) => (((s as Map<String, dynamic>)['progressPercent'] as num?)?.toInt() ?? 0) < 100,
                orElse: () => stages.last,
              );
              return [active];
            })()).map((s) {
              final st = s as Map<String, dynamic>;
              final sp = (st['progressPercent'] as num?)?.toInt() ?? 0;
              final friendlyStatus = sp >= 100 ? 'Completed' : (sp > 0 ? 'In Progress' : 'Upcoming');
              return Card(
                margin: const EdgeInsets.only(bottom: 8),
                color: Colors.white,
                child: Padding(
                  padding: const EdgeInsets.all(14),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Expanded(
                            child: Text('Stage ${st['stageOrder']} of ${stages.length}: ${st['name']}',
                                style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
                          ),
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                            decoration: BoxDecoration(
                              color: sp >= 100
                                  ? Colors.green.shade50
                                  : (sp > 0 ? Colors.amber.shade50 : Colors.grey.shade100),
                              borderRadius: BorderRadius.circular(10),
                            ),
                            child: Text(
                              '$sp% • $friendlyStatus',
                              style: TextStyle(
                                color: sp >= 100
                                    ? Colors.green.shade800
                                    : (sp > 0 ? const Color(0xFFB86628) : Colors.black54),
                                fontSize: 11,
                                fontWeight: FontWeight.bold,
                              ),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 8),
                      LinearProgressIndicator(value: sp / 100.0, minHeight: 6, borderRadius: BorderRadius.circular(6)),
                    ],
                  ),
                ),
              );
            }),
          const SizedBox(height: 16),
          const Text('Payment History', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
          const SizedBox(height: 8),
          if (payments.isEmpty)
            const Card(color: Colors.white, child: Padding(padding: EdgeInsets.all(16), child: Text('No payments recorded yet.')))
          else
            ...payments.map((pay) {
              final item = pay as Map<String, dynamic>;
              return Card(
                color: Colors.white,
                child: ListTile(
                  title: Text(_inr(item['amount']), style: const TextStyle(fontWeight: FontWeight.bold)),
                  subtitle: Text('${item['paymentDate']} • ${item['paymentMethod']}'),
                  trailing: const Chip(label: Text('Received', style: TextStyle(fontSize: 11))),
                ),
              );
            }),
        ],
      ),
    );
  }

  Widget _payBox(String label, String val, MaterialColor color) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.all(10),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(14),
          border: Border.all(color: color.shade200),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(label, style: TextStyle(fontSize: 10, fontWeight: FontWeight.bold, color: color.shade700)),
            const SizedBox(height: 4),
            FittedBox(
              fit: BoxFit.scaleDown,
              child: Text(val, style: TextStyle(fontSize: 14, fontWeight: FontWeight.bold, color: color.shade900)),
            ),
          ],
        ),
      ),
    );
  }
}
