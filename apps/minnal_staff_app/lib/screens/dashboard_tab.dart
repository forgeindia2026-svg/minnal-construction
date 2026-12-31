import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../services/api_client.dart';

class DashboardTab extends StatefulWidget {
  final StaffApiClient api;
  final ValueChanged<int> onNavigateIndex;

  const DashboardTab({super.key, required this.api, required this.onNavigateIndex});

  @override
  State<DashboardTab> createState() => _DashboardTabState();
}

class _DashboardTabState extends State<DashboardTab> {
  Map<String, dynamic>? _finance;
  List<dynamic> _enquiries = [];
  List<dynamic> _pendingReports = [];
  List<dynamic> _projects = [];
  List<dynamic> _customers = [];
  int _quoteCount = 0;
  int _siteCount = 0;
  bool _loading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final f = await widget.api.getCompanyFinanceSummary();
      final enqs = await widget.api.listEnquiries().catchError((_) => <dynamic>[]);
      final qts = await widget.api.listQuotations().catchError((_) => <dynamic>[]);
      final projs = await widget.api.listProjects().catchError((_) => <dynamic>[]);
      final custs = await widget.api.listCustomers().catchError((_) => <dynamic>[]);
      final dprs = await widget.api.listSiteReports().catchError((_) => <dynamic>[]);
      if (mounted) {
        setState(() {
          _finance = f;
          _enquiries = enqs;
          _quoteCount = qts.length;
          _projects = projs;
          _customers = custs;
          _siteCount = projs.length;
          _pendingReports = dprs.where((r) => (r as Map<String, dynamic>)['status'] == 'SUBMITTED').toList();
        });
      }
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
    final sites = (_finance?['sites'] as List<dynamic>?) ?? [];
    final totalContract = ((_finance?['totalContractValue'] as num?) ?? 0).toDouble();
    final totalCollected = ((_finance?['totalCollected'] as num?) ?? 0).toDouble();
    final pct = totalContract > 0 ? ((totalCollected / totalContract) * 100).round().clamp(0, 100) : 0;

    return RefreshIndicator(
      onRefresh: _load,
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          if (_loading) const LinearProgressIndicator(),
          if (_error != null)
            Card(
              color: Colors.red.shade50,
              child: Padding(
                padding: const EdgeInsets.all(12),
                child: Text(_error!, style: TextStyle(color: Colors.red.shade800)),
              ),
            ),

          // Business Overview Header + Quick Buttons (matches Web Admin)
          const Text('Business Overview', style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold)),
          const SizedBox(height: 2),
          const Text('Track your sites, customer payments, and daily expenses in one place.',
              style: TextStyle(fontSize: 12, color: Colors.black54)),
          const SizedBox(height: 12),
          Row(
            children: [
              FilledButton(
                onPressed: () => widget.onNavigateIndex(3),
                style: FilledButton.styleFrom(backgroundColor: const Color(0xFF181614)),
                child: const Text('+ Quotations', style: TextStyle(fontSize: 12)),
              ),
              const SizedBox(width: 8),
              FilledButton(
                onPressed: () => widget.onNavigateIndex(5),
                style: FilledButton.styleFrom(backgroundColor: const Color(0xFFB86628)),
                child: const Text('+ Daily Site Report', style: TextStyle(fontSize: 12)),
              ),
            ],
          ),
          const SizedBox(height: 16),

          // Money & Payments Summary Dark Card
          Container(
            padding: const EdgeInsets.all(18),
            decoration: BoxDecoration(
              color: const Color(0xFF181614),
              borderRadius: BorderRadius.circular(20),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text('Money & Payments Summary',
                    style: TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.bold)),
                const Text('Total across all running sites',
                    style: TextStyle(color: Colors.white60, fontSize: 11)),
                const SizedBox(height: 14),
                GridView.count(
                  crossAxisCount: 2,
                  shrinkWrap: true,
                  physics: const NeverScrollableScrollPhysics(),
                  mainAxisSpacing: 10,
                  crossAxisSpacing: 10,
                  childAspectRatio: 2.1,
                  children: [
                    _darkStat('TOTAL SITE VALUE', _inr(_finance?['totalContractValue'] ?? 0), Colors.white),
                    _darkStat('MONEY RECEIVED', _inr(_finance?['totalCollected'] ?? 0), const Color(0xFF34D399)),
                    _darkStat('BALANCE TO COLLECT', _inr(_finance?['totalPending'] ?? 0), const Color(0xFFFBBF24)),
                    _darkStat('TOTAL EXPENSES', _inr(_finance?['totalExpenses'] ?? 0), const Color(0xFFFB7185)),
                  ],
                ),
                const SizedBox(height: 12),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Text('Customer Payment Received', style: TextStyle(color: Colors.white70, fontSize: 11)),
                    Text('$pct% Received', style: const TextStyle(color: Color(0xFFF59E0B), fontSize: 11, fontWeight: FontWeight.bold)),
                  ],
                ),
                const SizedBox(height: 6),
                LinearProgressIndicator(
                  value: pct / 100.0,
                  backgroundColor: Colors.white12,
                  color: const Color(0xFFF59E0B),
                  minHeight: 7,
                  borderRadius: BorderRadius.circular(6),
                ),
              ],
            ),
          ),

          const SizedBox(height: 14),

          // 4 Full-Color KPI Cards
          GridView.count(
            crossAxisCount: 2,
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            mainAxisSpacing: 10,
            crossAxisSpacing: 10,
            childAspectRatio: 2.0,
            children: [
              _colorKpi('CUSTOMER ENQUIRIES', '${_enquiries.length}', Icons.inbox, const [Color(0xFFF59E0B), Color(0xFFEA580C)], () => widget.onNavigateIndex(1)),
              _colorKpi('QUOTATIONS', '$_quoteCount', Icons.description, const [Color(0xFF2563EB), Color(0xFF4338CA)], () => widget.onNavigateIndex(3)),
              _colorKpi('RUNNING SITES', '$_siteCount', Icons.apartment, const [Color(0xFF059669), Color(0xFF0F766E)], () => widget.onNavigateIndex(4)),
              _colorKpi('REPORTS TO CHECK', '${_pendingReports.length}', Icons.assignment, const [Color(0xFF7C3AED), Color(0xFF5B21B6)], () => widget.onNavigateIndex(5)),
            ],
          ),

          const SizedBox(height: 18),

          // Daily Site Reports Waiting for Check
          _sectionCard(
            title: 'Daily Site Reports',
            actionLabel: 'View All →',
            onAction: () => widget.onNavigateIndex(5),
            colors: const [Color(0xFF6D28D9), Color(0xFF3730A3)],
            child: _pendingReports.isEmpty
                ? const Padding(
                    padding: EdgeInsets.all(20),
                    child: Column(
                      children: [
                        Icon(Icons.check_circle_outline, color: Colors.green, size: 32),
                        SizedBox(height: 6),
                        Text('No pending reports. Everything is checked!', style: TextStyle(fontSize: 13, color: Colors.black54)),
                      ],
                    ),
                  )
                : Column(
                    children: _pendingReports.take(3).map((r) {
                      final rep = r as Map<String, dynamic>;
                      return ListTile(
                        title: Text(rep['workSummary'] ?? '', maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600)),
                        subtitle: Text('${rep['reportDate']} • ${rep['workforceCount']} Workers', style: const TextStyle(fontSize: 11)),
                        trailing: FilledButton(
                          onPressed: () async {
                            await widget.api.reviewSiteReport(rep['id'].toString(), 'approve');
                            _load();
                          },
                          style: FilledButton.styleFrom(backgroundColor: Colors.green, padding: const EdgeInsets.symmetric(horizontal: 10)),
                          child: const Text('Approve', style: TextStyle(fontSize: 11)),
                        ),
                      );
                    }).toList(),
                  ),
          ),

          const SizedBox(height: 16),

          // New Customer Enquiries
          _sectionCard(
            title: 'New Customer Enquiries',
            actionLabel: 'Open →',
            onAction: () => widget.onNavigateIndex(1),
            colors: const [Color(0xFFD97706), Color(0xFFC2410C)],
            child: _enquiries.isEmpty
                ? const Padding(
                    padding: EdgeInsets.all(20),
                    child: Text('No customer enquiries yet.', textAlign: TextAlign.center),
                  )
                : Column(
                    children: _enquiries.take(4).map((e) {
                      final enq = e as Map<String, dynamic>;
                      final name = (enq['fullName'] ?? '?').toString();
                      return ListTile(
                        leading: CircleAvatar(
                          backgroundColor: Colors.amber.shade100,
                          child: Text(name.isNotEmpty ? name[0].toUpperCase() : '?', style: const TextStyle(color: Color(0xFFB86628), fontWeight: FontWeight.bold)),
                        ),
                        title: Text(name, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14)),
                        subtitle: Text('${enq['phone']} • ${enq['location'] ?? 'India'}', style: const TextStyle(fontSize: 12)),
                        trailing: Chip(label: Text(enq['status'] ?? 'NEW', style: const TextStyle(fontSize: 10))),
                      );
                    }).toList(),
                  ),
          ),

          const SizedBox(height: 16),

          // Open projects — Financial Table
          Container(
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(18),
              border: Border.all(color: Colors.black12),
            ),
            clipBehavior: Clip.antiAlias,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text('Open projects', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
                      GestureDetector(
                        onTap: () => widget.onNavigateIndex(4),
                        child: const Text('Manage Sites →', style: TextStyle(color: Color(0xFFB86628), fontWeight: FontWeight.bold, fontSize: 12)),
                      ),
                    ],
                  ),
                ),
                const Divider(height: 1),
                if (sites.isEmpty)
                  const Padding(
                    padding: EdgeInsets.all(24),
                    child: Text('No running sites yet.', textAlign: TextAlign.center, style: TextStyle(color: Colors.black54)),
                  )
                else
                  SingleChildScrollView(
                    scrollDirection: Axis.horizontal,
                    child: DataTable(
                      showCheckboxColumn: false,
                      headingRowHeight: 40,
                      dataRowMinHeight: 54,
                      dataRowMaxHeight: 68,
                      columnSpacing: 20,
                      horizontalMargin: 16,
                      headingRowColor: WidgetStateProperty.all(const Color(0xFFFAF9F7)),
                      columns: const [
                        DataColumn(label: Text('Project', style: TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: Colors.black54))),
                        DataColumn(label: Text('Client', style: TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: Colors.black54))),
                        DataColumn(label: Text('Contract', style: TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: Colors.black54)), numeric: true),
                        DataColumn(label: Text('Received', style: TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: Colors.black54)), numeric: true),
                        DataColumn(label: Text('Cost so far', style: TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: Colors.black54)), numeric: true),
                        DataColumn(label: Text('Received − cost', style: TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: Colors.black54)), numeric: true),
                        DataColumn(label: Text('Status', style: TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: Colors.black54))),
                      ],
                      rows: sites.map((s) {
                        final site = s as Map<String, dynamic>;
                        final pid = site['projectId'];
                        Map<String, dynamic>? meta;
                        for (final p in _projects) {
                          final pm = p as Map<String, dynamic>;
                          if (pm['id'] == pid) {
                            meta = pm;
                            break;
                          }
                        }
                        final contract = ((site['contractValue'] as num?) ?? 0).toDouble();
                        final received = ((site['totalPaidByCustomer'] as num?) ?? 0).toDouble();
                        final cost = ((site['totalExpenses'] as num?) ?? 0).toDouble();
                        final net = received - cost;
                        final pct = contract > 0 ? ((received / contract) * 100).clamp(0, 100).toDouble() : 0.0;
                        final cityOrLoc = (meta?['city'] ?? meta?['location'] ?? '').toString();
                        final subParts = [
                          if ((meta?['projectCode'] ?? '').toString().isNotEmpty) meta!['projectCode'].toString(),
                          if (cityOrLoc.isNotEmpty) cityOrLoc,
                        ];
                        String clientName = '—';
                        final cid = meta?['customerId'];
                        if (cid != null) {
                          for (final c in _customers) {
                            final cm = c as Map<String, dynamic>;
                            if (cm['id'] == cid) {
                              clientName = (cm['name'] ?? '—').toString();
                              break;
                            }
                          }
                        }
                        final statusText = (meta?['status'] ?? 'Open').toString();

                        return DataRow(
                          onSelectChanged: (_) => widget.onNavigateIndex(4),
                          cells: [
                            DataCell(
                              Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                mainAxisAlignment: MainAxisAlignment.center,
                                children: [
                                  Text(
                                    (site['projectName'] ?? '').toString().toUpperCase(),
                                    style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 12),
                                  ),
                                  if (subParts.isNotEmpty)
                                    Text(
                                      subParts.join(' · '),
                                      style: const TextStyle(fontSize: 10, color: Colors.black54),
                                    ),
                                ],
                              ),
                            ),
                            DataCell(
                              Text(
                                clientName,
                                style: const TextStyle(fontSize: 12, color: Colors.black87),
                              ),
                            ),
                            DataCell(
                              contract > 0
                                  ? SizedBox(
                                      width: 108,
                                      child: Column(
                                        crossAxisAlignment: CrossAxisAlignment.end,
                                        mainAxisAlignment: MainAxisAlignment.center,
                                        children: [
                                          Text(_inr(contract), style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600)),
                                          const SizedBox(height: 4),
                                          ClipRRect(
                                            borderRadius: BorderRadius.circular(4),
                                            child: LinearProgressIndicator(
                                              value: pct / 100,
                                              minHeight: 5,
                                              backgroundColor: const Color(0xFFF1F5F9),
                                              valueColor: const AlwaysStoppedAnimation<Color>(Color(0xFF0EA5E9)),
                                            ),
                                          ),
                                          const SizedBox(height: 2),
                                          Text('${pct.toStringAsFixed(1)}%', style: const TextStyle(fontSize: 9, color: Colors.black45)),
                                        ],
                                      ),
                                    )
                                  : const Text('not set', style: TextStyle(fontSize: 11, color: Colors.black45)),
                            ),
                            DataCell(Text(_inr(received), style: const TextStyle(fontSize: 12))),
                            DataCell(Text(_inr(cost), style: const TextStyle(fontSize: 12))),
                            DataCell(
                              Text(
                                net < 0 ? '-${_inr(net.abs())}' : _inr(net),
                                style: TextStyle(
                                  fontSize: 12,
                                  fontWeight: FontWeight.bold,
                                  color: net < 0 ? Colors.red.shade700 : Colors.black87,
                                ),
                              ),
                            ),
                            DataCell(
                              Container(
                                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                                decoration: BoxDecoration(
                                  color: const Color(0xFFECFDF5),
                                  borderRadius: BorderRadius.circular(12),
                                  border: Border.all(color: const Color(0xFFA7F3D0)),
                                ),
                                child: Text(statusText, style: const TextStyle(fontSize: 10, fontWeight: FontWeight.w600, color: Color(0xFF047857))),
                              ),
                            ),
                          ],
                        );
                      }).toList(),
                    ),
                  ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _sectionCard({
    required String title,
    required String actionLabel,
    required VoidCallback onAction,
    required List<Color> colors,
    required Widget child,
  }) {
    return Container(
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(18),
        border: Border.all(color: Colors.black12),
      ),
      clipBehavior: Clip.antiAlias,
      child: Column(
        children: [
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
            decoration: BoxDecoration(gradient: LinearGradient(colors: colors)),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Expanded(child: Text(title, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 13), overflow: TextOverflow.ellipsis)),
                GestureDetector(
                  onTap: onAction,
                  child: Text(actionLabel, style: const TextStyle(color: Color(0xFFFCD34D), fontWeight: FontWeight.bold, fontSize: 12)),
                ),
              ],
            ),
          ),
          child,
        ],
      ),
    );
  }

  Widget _darkStat(String label, String value, Color valColor) {
    return Container(
      padding: const EdgeInsets.all(10),
      decoration: BoxDecoration(
        color: Colors.white.withValues(alpha: 0.06),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: Colors.white.withValues(alpha: 0.08)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Text(label, style: const TextStyle(color: Colors.white60, fontSize: 9, fontWeight: FontWeight.bold)),
          const SizedBox(height: 4),
          FittedBox(
            fit: BoxFit.scaleDown,
            child: Text(value, style: TextStyle(color: valColor, fontSize: 16, fontWeight: FontWeight.bold)),
          ),
        ],
      ),
    );
  }

  Widget _colorKpi(String label, String value, IconData icon, List<Color> colors, VoidCallback onTap) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(16),
      child: Container(
        padding: const EdgeInsets.all(12),
        decoration: BoxDecoration(
          gradient: LinearGradient(colors: colors, begin: Alignment.topLeft, end: Alignment.bottomRight),
          borderRadius: BorderRadius.circular(16),
        ),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Text(label, style: const TextStyle(color: Colors.white70, fontSize: 9, fontWeight: FontWeight.bold), overflow: TextOverflow.ellipsis),
                  Text(value, style: const TextStyle(color: Colors.white, fontSize: 22, fontWeight: FontWeight.bold)),
                ],
              ),
            ),
            Container(
              padding: const EdgeInsets.all(8),
              decoration: BoxDecoration(color: Colors.white24, borderRadius: BorderRadius.circular(10)),
              child: Icon(icon, color: Colors.white, size: 20),
            ),
          ],
        ),
      ),
    );
  }
}
