import 'dart:io';
import 'dart:typed_data';
import 'package:flutter/foundation.dart' show kIsWeb;
import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import 'package:intl/intl.dart';
import 'package:video_player/video_player.dart';
import '../services/api_client.dart';
import '../widgets/web_video_player.dart';
import 'accounting_screen.dart';
import 'customer_receipts_screen.dart';

class MoreAdminTab extends StatelessWidget {
  final StaffApiClient api;
  const MoreAdminTab({super.key, required this.api});

  @override
  Widget build(BuildContext context) {
    final sections = <Map<String, dynamic>>[
      {
        'header': 'PURCHASE & SALES',
        'items': [
          {
            'title': 'Purchase bills',
            'subtitle': 'Vendor & material purchase bills',
            'icon': Icons.receipt_long,
            'color': const Color(0xFFB86628),
            'page': AccountingScreen(api: api, mode: 'PURCHASE_BILL'),
          },
          {
            'title': 'Client bills',
            'subtitle': 'RA bills & invoices raised to clients',
            'icon': Icons.description_outlined,
            'color': const Color(0xFF0284C7),
            'page': AccountingScreen(api: api, mode: 'CLIENT_BILL'),
          },
        ],
      },
      {
        'header': 'MONEY',
        'items': [
          {
            'title': 'Customer receipts',
            'subtitle': 'Payments received from customers',
            'icon': Icons.call_received,
            'color': const Color(0xFF047857),
            'page': CustomerReceiptsScreen(api: api),
          },
          {
            'title': 'Supplier payments',
            'subtitle': 'Payments made to material suppliers',
            'icon': Icons.call_made,
            'color': const Color(0xFFD97706),
            'page': AccountingScreen(api: api, mode: 'SUPPLIER_PAYMENT'),
          },
          {
            'title': 'Expenses',
            'subtitle': 'Site & operational expenses',
            'icon': Icons.currency_rupee,
            'color': const Color(0xFFDC2626),
            'page': AccountingScreen(api: api, mode: 'EXPENSE'),
          },
          {
            'title': 'Other income',
            'subtitle': 'Scrap sales, rent & miscellaneous income',
            'icon': Icons.savings,
            'color': const Color(0xFF0D9488),
            'page': AccountingScreen(api: api, mode: 'OTHER_INCOME'),
          },
        ],
      },
      {
        'header': 'OPERATIONS & ADMIN',
        'items': [
          {
            'title': 'Employees',
            'subtitle': 'Site Managers, Engineers, Masons & Salaries',
            'icon': Icons.engineering,
            'color': const Color(0xFFB86628),
            'page': EmployeesScreen(api: api),
          },
          {
            'title': 'Customer Enquiries',
            'subtitle': 'Leads, Call Status & Follow-ups',
            'icon': Icons.inbox,
            'color': const Color(0xFF1D4ED8),
            'page': EnquiriesScreen(api: api),
          },
          {
            'title': 'Quotations',
            'subtitle': 'View Quotes & Convert to Running Site',
            'icon': Icons.description,
            'color': const Color(0xFF047857),
            'page': QuotationsScreen(api: api),
          },
          {
            'title': 'Materials & Stock',
            'subtitle': 'Cement, Steel, Sand Stock-In & Issue to Site',
            'icon': Icons.inventory_2,
            'color': const Color(0xFF7C3AED),
            'page': MaterialsScreen(api: api),
          },
          {
            'title': 'Customers',
            'subtitle': 'Client Directory & Add New Customer',
            'icon': Icons.people,
            'color': const Color(0xFF0284C7),
            'page': CustomersScreen(api: api),
          },
          {
            'title': 'Users & Roles',
            'subtitle': 'Admin & Site Manager Staff Accounts',
            'icon': Icons.verified_user,
            'color': const Color(0xFF475569),
            'page': UsersScreen(api: api),
          },
          {
            'title': 'Project Reels & Videos',
            'subtitle': 'Upload Project Videos & Photos for Customer App',
            'icon': Icons.video_library,
            'color': const Color(0xFFE11D48),
            'page': ReelsAdminScreen(api: api),
          },
        ],
      },
    ];

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        const Text('Admin & Accounting Modules', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
        const SizedBox(height: 12),
        ...sections.expand((sec) {
          final items = sec['items'] as List<Map<String, dynamic>>;
          return [
            Padding(
              padding: const EdgeInsets.only(top: 6, bottom: 8, left: 4),
              child: Text(
                sec['header'] as String,
                style: const TextStyle(fontSize: 11, fontWeight: FontWeight.bold, letterSpacing: 0.8, color: Colors.black54),
              ),
            ),
            ...items.map((m) {
              final color = m['color'] as Color;
              return Card(
                margin: const EdgeInsets.only(bottom: 10),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                child: ListTile(
                  contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                  leading: CircleAvatar(
                    backgroundColor: color.withValues(alpha: 0.14),
                    child: Icon(m['icon'] as IconData, color: color),
                  ),
                  title: Text(m['title'] as String, style: const TextStyle(fontWeight: FontWeight.bold)),
                  subtitle: Text(m['subtitle'] as String, style: const TextStyle(fontSize: 12)),
                  trailing: const Icon(Icons.chevron_right),
                  onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => m['page'] as Widget)),
                ),
              );
            }),
          ];
        }),
      ],
    );
  }
}

class EmployeesScreen extends StatefulWidget {
  final StaffApiClient api;
  const EmployeesScreen({super.key, required this.api});

  @override
  State<EmployeesScreen> createState() => _EmployeesScreenState();
}

class _EmployeesScreenState extends State<EmployeesScreen> {
  List<dynamic> _items = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() => _loading = true);
    try {
      final list = await widget.api.listEmployees();
      if (mounted) setState(() => _items = list);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _addDialog() async {
    final nameCtrl = TextEditingController();
    final phoneCtrl = TextEditingController();
    final salaryCtrl = TextEditingController();
    final passCtrl = TextEditingController();
    String designation = 'Site Manager';
    String salaryType = 'MONTHLY';
    bool giveLogin = true;
    bool hidePass = true;
    bool saving = false;
    String? errMsg;

    await showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.white,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(22))),
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setSheet) => Padding(
          padding: EdgeInsets.fromLTRB(20, 20, 20, MediaQuery.of(ctx).viewInsets.bottom + 20),
          child: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                const Text('Add Employee', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                const SizedBox(height: 12),
                if (errMsg != null)
                  Container(
                    padding: const EdgeInsets.all(10),
                    margin: const EdgeInsets.only(bottom: 10),
                    decoration: BoxDecoration(color: Colors.red.shade50, borderRadius: BorderRadius.circular(10)),
                    child: Text(errMsg!, style: TextStyle(color: Colors.red.shade800, fontSize: 12)),
                  ),
                TextField(controller: nameCtrl, decoration: const InputDecoration(labelText: 'Full Name *', border: OutlineInputBorder())),
                const SizedBox(height: 10),
                TextField(controller: phoneCtrl, keyboardType: TextInputType.phone, decoration: const InputDecoration(labelText: 'Phone *', border: OutlineInputBorder())),
                const SizedBox(height: 10),
                DropdownButtonFormField<String>(
                  initialValue: designation,
                  items: const [
                    'Site Manager',
                    'Site Engineer',
                    'Site Supervisor',
                    'Mason',
                    'Electrician',
                    'Plumber',
                    'Helper / Labour',
                    'Driver',
                  ].map((d) => DropdownMenuItem(value: d, child: Text(d))).toList(),
                  onChanged: (v) => setSheet(() {
                    designation = v!;
                    giveLogin = designation == 'Site Manager' || designation == 'Site Engineer' || designation == 'Site Supervisor';
                  }),
                  decoration: const InputDecoration(labelText: 'Designation', border: OutlineInputBorder()),
                ),
                const SizedBox(height: 10),
                Row(
                  children: [
                    Expanded(
                      child: DropdownButtonFormField<String>(
                        initialValue: salaryType,
                        items: const [
                          DropdownMenuItem(value: 'MONTHLY', child: Text('Monthly')),
                          DropdownMenuItem(value: 'DAILY', child: Text('Daily Wage')),
                        ],
                        onChanged: (v) => setSheet(() => salaryType = v!),
                        decoration: const InputDecoration(labelText: 'Pay Type', border: OutlineInputBorder()),
                      ),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: TextField(
                        controller: salaryCtrl,
                        keyboardType: TextInputType.number,
                        decoration: const InputDecoration(labelText: 'Amount (₹)', border: OutlineInputBorder()),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 10),
                SwitchListTile(
                  contentPadding: EdgeInsets.zero,
                  title: const Text('Give App Login Access', style: TextStyle(fontSize: 14, fontWeight: FontWeight.w600)),
                  subtitle: const Text('Employee can login using their Phone No & Password', style: TextStyle(fontSize: 11)),
                  value: giveLogin,
                  activeThumbColor: const Color(0xFFB86628),
                  onChanged: (v) => setSheet(() => giveLogin = v),
                ),
                if (giveLogin) ...[
                  TextField(
                    controller: passCtrl,
                    obscureText: hidePass,
                    decoration: InputDecoration(
                      labelText: 'Login Password (min 8 chars) *',
                      border: const OutlineInputBorder(),
                      suffixIcon: IconButton(
                        icon: Icon(hidePass ? Icons.visibility_off : Icons.visibility),
                        onPressed: () => setSheet(() => hidePass = !hidePass),
                      ),
                    ),
                  ),
                ],
                const SizedBox(height: 14),
                FilledButton(
                  style: FilledButton.styleFrom(
                    backgroundColor: const Color(0xFF181614),
                    foregroundColor: const Color(0xFFFCD34D),
                    padding: const EdgeInsets.symmetric(vertical: 14),
                  ),
                  onPressed: saving
                      ? null
                      : () async {
                          if (nameCtrl.text.trim().isEmpty || phoneCtrl.text.trim().isEmpty) {
                            setSheet(() => errMsg = 'Full Name and Phone are required.');
                            return;
                          }
                          if (giveLogin && passCtrl.text.trim().length < 8) {
                            setSheet(() => errMsg = 'Password must be at least 8 characters.');
                            return;
                          }
                          setSheet(() {
                            saving = true;
                            errMsg = null;
                          });
                          try {
                            final phone = phoneCtrl.text.trim();
                            final digits = phone.replaceAll(RegExp(r'\D'), '');
                            final internalEmail = '${digits.isNotEmpty ? digits : DateTime.now().millisecondsSinceEpoch}@staff.minnal.local';
                            await widget.api.createEmployee({
                              'fullName': nameCtrl.text.trim(),
                              'phone': phone,
                              'designation': designation,
                              'salaryType': salaryType,
                              'salaryAmount': double.tryParse(salaryCtrl.text) ?? 0,
                            });
                            if (giveLogin) {
                              final roleCode = designation == 'Site Manager' ? 'PROJECT_MANAGER' : 'SITE_ENGINEER';
                              await widget.api.createUser({
                                'fullName': nameCtrl.text.trim(),
                                'email': internalEmail,
                                'phone': phone,
                                'password': passCtrl.text.trim(),
                                'roleCodes': [roleCode],
                              });
                            }
                            if (ctx.mounted) Navigator.pop(ctx);
                            _load();
                            if (mounted) {
                              ScaffoldMessenger.of(context).showSnackBar(
                                SnackBar(content: Text(giveLogin ? 'Employee & Login Access created!' : 'Employee added!')),
                              );
                            }
                          } catch (e) {
                            setSheet(() {
                              saving = false;
                              errMsg = e.toString().replaceFirst('Exception: ', '');
                            });
                          }
                        },
                  child: Text(saving ? 'Saving...' : 'Save Employee'),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final activeCount = _items.where((e) => (e as Map<String, dynamic>)['status'] == 'ACTIVE').length;
    final monthlyPayroll = _items
        .where((e) => (e as Map<String, dynamic>)['status'] == 'ACTIVE' && e['salaryType'] == 'MONTHLY')
        .fold<double>(0, (s, e) => s + ((e['salaryAmount'] as num?)?.toDouble() ?? 0));
    final dailyCount = _items
        .where((e) => (e as Map<String, dynamic>)['status'] == 'ACTIVE' && e['salaryType'] == 'DAILY')
        .length;

    return Scaffold(
      backgroundColor: Colors.transparent,
      floatingActionButton: FloatingActionButton.extended(
        onPressed: _addDialog,
        backgroundColor: const Color(0xFFB86628),
        foregroundColor: Colors.white,
        icon: const Icon(Icons.person_add),
        label: const Text('Add Employee'),
      ),
      body: RefreshIndicator(
        onRefresh: _load,
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            if (_loading) const LinearProgressIndicator(),
            const Text('Employees & Workforce', style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold)),
            const SizedBox(height: 12),
            GridView.count(
              crossAxisCount: 2,
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              mainAxisSpacing: 8,
              crossAxisSpacing: 8,
              childAspectRatio: 2.3,
              children: [
                _empKpi('TOTAL EMPLOYEES', '${_items.length}', Colors.amber),
                _empKpi('ACTIVE STAFF', '$activeCount', Colors.green),
                _empKpi('MONTHLY PAYROLL', '₹${NumberFormat('#,##,###', 'en_IN').format(monthlyPayroll.round())}', Colors.blue),
                _empKpi('DAILY WAGE', '$dailyCount', Colors.orange),
              ],
            ),
            const SizedBox(height: 12),
            if (_items.isEmpty && !_loading)
              Container(
                padding: const EdgeInsets.all(24),
                decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(16), border: Border.all(color: Colors.black12)),
                child: const Text('No employees added yet. Tap + Add Employee below.', textAlign: TextAlign.center, style: TextStyle(color: Colors.black54)),
              )
            else
              ..._items.map((e) {
                final emp = e as Map<String, dynamic>;
                final active = emp['status'] == 'ACTIVE';
                return Container(
                  margin: const EdgeInsets.only(bottom: 12),
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    gradient: const LinearGradient(colors: [Color(0xFF1B3A2F), Color(0xFF11261F)]),
                    borderRadius: BorderRadius.circular(18),
                  ),
                  child: Row(
                    children: [
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(emp['employeeCode'] ?? '', style: const TextStyle(color: Color(0xFFFCD34D), fontSize: 11, fontWeight: FontWeight.bold)),
                            Text(emp['fullName'] ?? '', style: const TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.bold)),
                            const SizedBox(height: 2),
                            Text('${emp['designation']} • ${emp['phone']}', style: const TextStyle(color: Colors.white70, fontSize: 12)),
                            const SizedBox(height: 4),
                            Text('₹${emp['salaryAmount']} / ${emp['salaryType'] == 'DAILY' ? 'day' : 'month'}', style: const TextStyle(color: Color(0xFFF59E0B), fontWeight: FontWeight.bold, fontSize: 13)),
                          ],
                        ),
                      ),
                      FilledButton(
                        onPressed: () async {
                          await widget.api.updateEmployeeStatus(emp['id'].toString(), active ? 'INACTIVE' : 'ACTIVE');
                          _load();
                        },
                        style: FilledButton.styleFrom(backgroundColor: active ? Colors.greenAccent : Colors.white24, foregroundColor: active ? Colors.black : Colors.white),
                        child: Text(active ? 'ACTIVE' : 'INACTIVE', style: const TextStyle(fontSize: 11, fontWeight: FontWeight.bold)),
                      ),
                    ],
                  ),
                );
              }),
          ],
        ),
      ),
    );
  }
  Widget _empKpi(String label, String val, MaterialColor color) {
    return Container(
      padding: const EdgeInsets.all(10),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(14),
        border: Border(top: BorderSide(color: color, width: 4)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Text(label, style: const TextStyle(fontSize: 9, fontWeight: FontWeight.bold, color: Colors.black54)),
          const SizedBox(height: 2),
          FittedBox(fit: BoxFit.scaleDown, child: Text(val, style: const TextStyle(fontSize: 17, fontWeight: FontWeight.bold))),
        ],
      ),
    );
  }
}

class EnquiriesScreen extends StatefulWidget {
  final StaffApiClient api;
  const EnquiriesScreen({super.key, required this.api});

  @override
  State<EnquiriesScreen> createState() => _EnquiriesScreenState();
}

class _EnquiriesScreenState extends State<EnquiriesScreen> {
  List<dynamic> _items = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() => _loading = true);
    try {
      final list = await widget.api.listEnquiries();
      if (mounted) setState(() => _items = list);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.transparent,
      body: RefreshIndicator(
        onRefresh: _load,
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            if (_loading) const LinearProgressIndicator(),
            const Text('Customer Enquiries', style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold)),
            const SizedBox(height: 12),
            if (_items.isEmpty && !_loading)
              Container(
                padding: const EdgeInsets.all(24),
                decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(16), border: Border.all(color: Colors.black12)),
                child: const Text('No customer enquiries yet.', textAlign: TextAlign.center, style: TextStyle(color: Colors.black54)),
              )
            else
              ..._items.map((e) {
                final enq = e as Map<String, dynamic>;
                return Container(
                  margin: const EdgeInsets.only(bottom: 12),
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    gradient: const LinearGradient(colors: [Color(0xFF1E293B), Color(0xFF0F172A)]),
                    borderRadius: BorderRadius.circular(18),
                  ),
                  child: Row(
                    children: [
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(enq['referenceNumber'] ?? '', style: const TextStyle(color: Color(0xFFFCD34D), fontSize: 11, fontWeight: FontWeight.bold)),
                            Text(enq['fullName'] ?? '', style: const TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.bold)),
                            const SizedBox(height: 4),
                            Text('${enq['phone']} • ${enq['location'] ?? 'India'}', style: const TextStyle(color: Colors.white70, fontSize: 12)),
                          ],
                        ),
                      ),
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 2),
                        decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(12)),
                        child: DropdownButtonHideUnderline(
                          child: DropdownButton<String>(
                            value: enq['status']?.toString() ?? 'NEW',
                            items: const ['NEW', 'CONTACTED', 'QUALIFIED', 'CONVERTED', 'LOST']
                                .map((s) => DropdownMenuItem(value: s, child: Text(s, style: const TextStyle(fontSize: 11, fontWeight: FontWeight.bold))))
                                .toList(),
                            onChanged: (v) async {
                              if (v == null) return;
                              await widget.api.updateEnquiryStatus(enq['id'].toString(), v);
                              _load();
                            },
                          ),
                        ),
                      ),
                    ],
                  ),
                );
              }),
          ],
        ),
      ),
    );
  }
}

class QuotationsScreen extends StatefulWidget {
  final StaffApiClient api;
  const QuotationsScreen({super.key, required this.api});

  @override
  State<QuotationsScreen> createState() => _QuotationsScreenState();
}

class _QuotationsScreenState extends State<QuotationsScreen> {
  List<dynamic> _items = [];
  Map<String, Map<String, dynamic>> _customerMap = {};
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() => _loading = true);
    try {
      final results = await Future.wait([
        widget.api.listQuotations(),
        widget.api.listCustomers().catchError((_) => <dynamic>[]),
      ]);
      final custMap = <String, Map<String, dynamic>>{};
      for (final c in results[1]) {
        final cm = c as Map<String, dynamic>;
        if (cm['id'] != null) custMap[cm['id'].toString()] = cm;
      }
      if (mounted) {
        setState(() {
          _items = results[0];
          _customerMap = custMap;
        });
      }
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.transparent,
      body: RefreshIndicator(
        onRefresh: _load,
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            if (_loading) const LinearProgressIndicator(),
            const Text('Quotations', style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold)),
            const SizedBox(height: 12),
            if (_items.isEmpty && !_loading)
              Container(
                padding: const EdgeInsets.all(24),
                decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(16), border: Border.all(color: Colors.black12)),
                child: const Text('No quotations created yet.', textAlign: TextAlign.center, style: TextStyle(color: Colors.black54)),
              )
            else
              ..._items.map((q) {
                final qt = q as Map<String, dynamic>;
                final cust = _customerMap[qt['customerId']?.toString() ?? ''];
                final custName = cust?['name']?.toString() ?? 'Customer';
                final custPhone = cust?['phone']?.toString() ?? '-';
                final siteLoc = qt['siteAddress']?.toString() ?? '-';
                final category = qt['projectCategory']?.toString() ?? 'Construction';
                final rev = qt['revisionNumber'] ?? 1;
                final amt = ((qt['totalAmount'] as num?) ?? 0).round();
                final amtFmt = NumberFormat('#,##,###', 'en_IN').format(amt);

                return Container(
                  margin: const EdgeInsets.only(bottom: 12),
                  padding: const EdgeInsets.all(18),
                  decoration: BoxDecoration(
                    gradient: const LinearGradient(colors: [Color(0xFF0B4A2E), Color(0xFF062E1B)]),
                    borderRadius: BorderRadius.circular(20),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Text('#${qt['quotationNumber'] ?? ''} • v$rev', style: const TextStyle(color: Color(0xFFD9F99D), fontWeight: FontWeight.bold, fontSize: 12)),
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                            decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(14)),
                            child: Text(qt['status'] ?? '', style: const TextStyle(fontSize: 10, fontWeight: FontWeight.bold, color: Colors.black87)),
                          ),
                        ],
                      ),
                      const SizedBox(height: 6),
                      Text(custName, style: const TextStyle(color: Colors.white, fontSize: 19, fontWeight: FontWeight.bold)),
                      Text(category, style: const TextStyle(color: Colors.white70, fontSize: 12)),
                      const Divider(color: Colors.white24, height: 22),
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          const Text('Total Amount', style: TextStyle(color: Colors.white70, fontSize: 12)),
                          Text('₹$amtFmt', style: const TextStyle(color: Color(0xFFFACC15), fontSize: 19, fontWeight: FontWeight.bold)),
                        ],
                      ),
                      const SizedBox(height: 10),
                      Wrap(
                        spacing: 8,
                        runSpacing: 6,
                        children: [
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
                            decoration: BoxDecoration(color: Colors.white12, borderRadius: BorderRadius.circular(10)),
                            child: Text('📞 $custPhone', style: const TextStyle(color: Colors.white, fontSize: 11)),
                          ),
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
                            decoration: BoxDecoration(color: Colors.white12, borderRadius: BorderRadius.circular(10)),
                            child: Text('📍 $siteLoc', style: const TextStyle(color: Colors.white, fontSize: 11)),
                          ),
                        ],
                      ),
                    ],
                  ),
                );
              }),
          ],
        ),
      ),
    );
  }
}

class MaterialsScreen extends StatefulWidget {
  final StaffApiClient api;
  const MaterialsScreen({super.key, required this.api});

  @override
  State<MaterialsScreen> createState() => _MaterialsScreenState();
}

class _MaterialsScreenState extends State<MaterialsScreen> {
  List<dynamic> _items = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() => _loading = true);
    try {
      final list = await widget.api.listMaterials();
      if (mounted) setState(() => _items = list);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _stockAction(Map<String, dynamic> mat, bool isStockIn) async {
    final qtyCtrl = TextEditingController();
    final noteCtrl = TextEditingController();
    await showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Text('${isStockIn ? 'Stock In' : 'Issue to Site'}: ${mat['materialName']}'),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            TextField(controller: qtyCtrl, keyboardType: TextInputType.number, decoration: InputDecoration(labelText: 'Quantity (${mat['unit']}) *')),
            const SizedBox(height: 8),
            TextField(controller: noteCtrl, decoration: const InputDecoration(labelText: 'Notes / Site')),
          ],
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Cancel')),
          FilledButton(
            onPressed: () async {
              final qty = double.tryParse(qtyCtrl.text) ?? 0;
              if (qty <= 0) return;
              if (isStockIn) {
                await widget.api.stockInMaterial(mat['materialId'].toString(), qty, noteCtrl.text);
              } else {
                await widget.api.issueMaterialToSite(mat['materialId'].toString(), null, qty, noteCtrl.text);
              }
              if (ctx.mounted) Navigator.pop(ctx);
              _load();
            },
            child: const Text('Save'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.transparent,
      body: RefreshIndicator(
        onRefresh: _load,
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            if (_loading) const LinearProgressIndicator(),
            const Text('Materials & Stock', style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold)),
            const SizedBox(height: 12),
            if (_items.isEmpty && !_loading)
              Container(
                padding: const EdgeInsets.all(24),
                decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(16), border: Border.all(color: Colors.black12)),
                child: const Text('No materials added yet. Add Cement, Steel, Sand from Web Admin or Stock-In.', textAlign: TextAlign.center, style: TextStyle(color: Colors.black54)),
              )
            else
              ..._items.map((m) {
                final mat = m as Map<String, dynamic>;
                return Container(
                  margin: const EdgeInsets.only(bottom: 12),
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(16), border: Border.all(color: Colors.black12)),
                  child: Row(
                    children: [
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(mat['materialName'] ?? '', style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 15)),
                            Text('${mat['category']} • Stock: ${mat['currentStock']} ${mat['unit']}', style: const TextStyle(fontSize: 12, color: Colors.black54)),
                          ],
                        ),
                      ),
                      TextButton(onPressed: () => _stockAction(mat, true), child: const Text('+ In')),
                      TextButton(onPressed: () => _stockAction(mat, false), child: const Text('- Issue')),
                    ],
                  ),
                );
              }),
          ],
        ),
      ),
    );
  }
}

class CustomersScreen extends StatefulWidget {
  final StaffApiClient api;
  const CustomersScreen({super.key, required this.api});

  @override
  State<CustomersScreen> createState() => _CustomersScreenState();
}

class _CustomersScreenState extends State<CustomersScreen> {
  List<dynamic> _items = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() => _loading = true);
    try {
      final list = await widget.api.listCustomers();
      if (mounted) setState(() => _items = list);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _addDialog() async {
    final nameCtrl = TextEditingController();
    final phoneCtrl = TextEditingController();
    final emailCtrl = TextEditingController();
    await showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Add Customer'),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            TextField(controller: nameCtrl, decoration: const InputDecoration(labelText: 'Name *')),
            TextField(controller: phoneCtrl, keyboardType: TextInputType.phone, decoration: const InputDecoration(labelText: 'Phone *')),
            TextField(controller: emailCtrl, decoration: const InputDecoration(labelText: 'Email')),
          ],
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Cancel')),
          FilledButton(
            onPressed: () async {
              if (nameCtrl.text.trim().isEmpty || phoneCtrl.text.trim().isEmpty) return;
              await widget.api.createCustomer({
                'name': nameCtrl.text.trim(),
                'phone': phoneCtrl.text.trim(),
                if (emailCtrl.text.trim().isNotEmpty) 'email': emailCtrl.text.trim(),
              });
              if (ctx.mounted) Navigator.pop(ctx);
              _load();
            },
            child: const Text('Save'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.transparent,
      floatingActionButton: FloatingActionButton.extended(
        onPressed: _addDialog,
        backgroundColor: const Color(0xFFB86628),
        foregroundColor: Colors.white,
        icon: const Icon(Icons.person_add),
        label: const Text('Add Customer'),
      ),
      body: RefreshIndicator(
        onRefresh: _load,
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            if (_loading) const LinearProgressIndicator(),
            const Text('Customers', style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold)),
            const SizedBox(height: 12),
            ..._items.map((c) {
              final cust = c as Map<String, dynamic>;
              return Container(
                margin: const EdgeInsets.only(bottom: 12),
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  gradient: const LinearGradient(colors: [Color(0xFF16367A), Color(0xFF0E2252)]),
                  borderRadius: BorderRadius.circular(18),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(cust['customerCode'] ?? '', style: const TextStyle(color: Color(0xFFFCD34D), fontSize: 11, fontWeight: FontWeight.bold)),
                    const SizedBox(height: 2),
                    Text(cust['name'] ?? '', style: const TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.bold)),
                    const SizedBox(height: 6),
                    Text('${cust['phone']} • ${cust['email'] ?? '-'}', style: const TextStyle(color: Colors.white70, fontSize: 12)),
                  ],
                ),
              );
            }),
          ],
        ),
      ),
    );
  }
}

class UsersScreen extends StatefulWidget {
  final StaffApiClient api;
  const UsersScreen({super.key, required this.api});

  @override
  State<UsersScreen> createState() => _UsersScreenState();
}

class _UsersScreenState extends State<UsersScreen> {
  List<dynamic> _items = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() => _loading = true);
    try {
      final list = await widget.api.listUsers();
      if (mounted) setState(() => _items = list);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.transparent,
      body: RefreshIndicator(
        onRefresh: _load,
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            if (_loading) const LinearProgressIndicator(),
            const Text('Users & Staff Roles', style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold)),
            const SizedBox(height: 12),
            ..._items.map((u) {
              final usr = u as Map<String, dynamic>;
              final active = usr['active'] == true;
              return Container(
                margin: const EdgeInsets.only(bottom: 12),
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  gradient: const LinearGradient(colors: [Color(0xFF16367A), Color(0xFF0E2252)]),
                  borderRadius: BorderRadius.circular(18),
                ),
                child: Row(
                  children: [
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(usr['fullName'] ?? '', style: const TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.bold)),
                          Text(usr['email'] ?? '', style: const TextStyle(color: Colors.white70, fontSize: 12)),
                          const SizedBox(height: 4),
                          Text((usr['roles'] as List<dynamic>?)?.join(', ') ?? '', style: const TextStyle(color: Color(0xFFFCD34D), fontSize: 11, fontWeight: FontWeight.bold)),
                        ],
                      ),
                    ),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                      decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(12)),
                      child: Text(active ? 'ACTIVE' : 'DISABLED', style: const TextStyle(fontSize: 10, fontWeight: FontWeight.bold)),
                    ),
                  ],
                ),
              );
            }),
          ],
        ),
      ),
    );
  }
}

class ReelsAdminScreen extends StatefulWidget {
  final StaffApiClient api;
  const ReelsAdminScreen({super.key, required this.api});

  @override
  State<ReelsAdminScreen> createState() => _ReelsAdminScreenState();
}

class _ReelsAdminScreenState extends State<ReelsAdminScreen> {
  List<dynamic> _reels = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() => _loading = true);
    try {
      final list = await widget.api.listAdminReels();
      if (mounted) setState(() => _reels = list);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _uploadDialog(bool isVideo) async {
    final picked = isVideo
        ? await ImagePicker().pickVideo(source: ImageSource.gallery)
        : await ImagePicker().pickImage(source: ImageSource.gallery, imageQuality: 85);
    if (picked == null || !mounted) return;
    final uploaded = await Navigator.push<bool>(
      context,
      MaterialPageRoute(
        builder: (_) => _ReelComposerPage(
          api: widget.api,
          file: picked,
          isVideo: isVideo,
        ),
      ),
    );
    if (uploaded == true && mounted) {
      _load();
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.transparent,
      body: RefreshIndicator(
        onRefresh: _load,
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            if (_loading) const LinearProgressIndicator(),
            const Text('Project Reels & Videos', style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold)),
            const SizedBox(height: 12),
            Row(
              children: [
                Expanded(
                  child: FilledButton.icon(
                    onPressed: () => _uploadDialog(true),
                    icon: const Icon(Icons.videocam, size: 18),
                    label: const Text('Upload Video', maxLines: 1),
                    style: FilledButton.styleFrom(backgroundColor: const Color(0xFF181614), padding: const EdgeInsets.symmetric(vertical: 12)),
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: OutlinedButton.icon(
                    onPressed: () => _uploadDialog(false),
                    icon: const Icon(Icons.photo, size: 18),
                    label: const Text('Upload Photo', maxLines: 1),
                    style: OutlinedButton.styleFrom(backgroundColor: Colors.white, padding: const EdgeInsets.symmetric(vertical: 12)),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 14),
            if (_reels.isEmpty && !_loading)
              Container(
                padding: const EdgeInsets.all(24),
                decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(16), border: Border.all(color: Colors.black12)),
                child: const Text('No project reels uploaded yet.', textAlign: TextAlign.center, style: TextStyle(color: Colors.black54)),
              )
            else
              GridView.builder(
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
                  crossAxisCount: MediaQuery.of(context).size.width > 600 ? 3 : 2,
                  childAspectRatio: 0.62,
                  crossAxisSpacing: 10,
                  mainAxisSpacing: 10,
                ),
                itemCount: _reels.length,
                itemBuilder: (ctx, idx) {
                  final reel = _reels[idx] as Map<String, dynamic>;
                  final fullUrl = '${widget.api.baseUrl}/public/reels/${reel['id']}/media';
                  return _AdminReelGridTile(
                    reel: reel,
                    mediaUrl: fullUrl,
                    onTap: () {
                      Navigator.push(
                        context,
                        MaterialPageRoute(
                          builder: (_) => _AdminReelPlayerPage(
                            reel: reel,
                            mediaUrl: fullUrl,
                            onDelete: () async {
                              await widget.api.deleteReel(reel['id'].toString());
                              if (mounted) _load();
                            },
                          ),
                        ),
                      );
                    },
                    onDelete: () async {
                      await widget.api.deleteReel(reel['id'].toString());
                      _load();
                    },
                  );
                },
              ),
          ],
        ),
      ),
    );
  }
}

class _AdminReelGridTile extends StatefulWidget {
  final Map<String, dynamic> reel;
  final String mediaUrl;
  final VoidCallback onTap;
  final VoidCallback onDelete;

  const _AdminReelGridTile({
    required this.reel,
    required this.mediaUrl,
    required this.onTap,
    required this.onDelete,
  });

  @override
  State<_AdminReelGridTile> createState() => _AdminReelGridTileState();
}

class _AdminReelGridTileState extends State<_AdminReelGridTile> {
  VideoPlayerController? _vidCtrl;
  bool _ready = false;

  @override
  void initState() {
    super.initState();
    if (!kIsWeb && widget.reel['mediaType'] == 'VIDEO' && widget.mediaUrl.isNotEmpty) {
      _initThumb();
    }
  }

  Future<void> _initThumb() async {
    try {
      final c = VideoPlayerController.networkUrl(Uri.parse(widget.mediaUrl));
      _vidCtrl = c;
      await c.initialize();
      await c.setVolume(0);
      await c.seekTo(const Duration(milliseconds: 200));
      if (mounted) setState(() => _ready = true);
    } catch (_) {}
  }

  @override
  void dispose() {
    _vidCtrl?.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final isVideo = widget.reel['mediaType'] == 'VIDEO';
    final title = widget.reel['title']?.toString() ?? '';
    final loc = widget.reel['location']?.toString().trim() ?? '';
    final likes = widget.reel['likesCount'] ?? 0;

    return GestureDetector(
      onTap: widget.onTap,
      child: Container(
        decoration: BoxDecoration(
          color: const Color(0xFF181614),
          borderRadius: BorderRadius.circular(16),
          boxShadow: const [BoxShadow(color: Color(0x18000000), blurRadius: 8, offset: Offset(0, 3))],
        ),
        clipBehavior: Clip.antiAlias,
        child: Stack(
          fit: StackFit.expand,
          children: [
            if (isVideo && kIsWeb && widget.mediaUrl.isNotEmpty)
              IgnorePointer(
                child: WebVideoPlayer(
                  url: widget.mediaUrl,
                  autoPlay: false,
                  muted: true,
                  fit: BoxFit.cover,
                ),
              )
            else if (isVideo && _ready && _vidCtrl != null)
              FittedBox(
                fit: BoxFit.cover,
                child: SizedBox(
                  width: _vidCtrl!.value.size.width,
                  height: _vidCtrl!.value.size.height,
                  child: VideoPlayer(_vidCtrl!),
                ),
              )
            else if (!isVideo && widget.mediaUrl.isNotEmpty)
              Image.network(
                widget.mediaUrl,
                fit: BoxFit.cover,
                errorBuilder: (_, _, _) => const Center(
                  child: Icon(Icons.broken_image_outlined, color: Colors.white38, size: 36),
                ),
              )
            else
              const Center(
                child: Icon(Icons.play_circle_fill, color: Color(0xFFFCD34D), size: 42),
              ),
            // Dark gradient bottom overlay
            Positioned.fill(
              child: DecoratedBox(
                decoration: BoxDecoration(
                  gradient: LinearGradient(
                    begin: Alignment.topCenter,
                    end: Alignment.bottomCenter,
                    colors: [
                      Colors.black.withValues(alpha: 0.25),
                      Colors.transparent,
                      Colors.black.withValues(alpha: 0.85),
                    ],
                    stops: const [0.0, 0.45, 1.0],
                  ),
                ),
              ),
            ),
            // Top-left type pill
            Positioned(
              top: 8,
              left: 8,
              child: Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                decoration: BoxDecoration(
                  color: Colors.black54,
                  borderRadius: BorderRadius.circular(999),
                ),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Icon(
                      isVideo ? Icons.play_arrow_rounded : Icons.photo_outlined,
                      color: const Color(0xFFFCD34D),
                      size: 14,
                    ),
                    const SizedBox(width: 3),
                    Text(
                      isVideo ? 'Reel' : 'Photo',
                      style: const TextStyle(color: Colors.white, fontSize: 10, fontWeight: FontWeight.w600),
                    ),
                  ],
                ),
              ),
            ),
            // Top-right delete button
            Positioned(
              top: 6,
              right: 6,
              child: InkWell(
                onTap: widget.onDelete,
                child: Container(
                  padding: const EdgeInsets.all(5),
                  decoration: const BoxDecoration(color: Colors.black54, shape: BoxShape.circle),
                  child: const Icon(Icons.delete_outline, color: Colors.redAccent, size: 16),
                ),
              ),
            ),
            // Bottom title + likes
            Positioned(
              left: 10,
              right: 10,
              bottom: 10,
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                mainAxisSize: MainAxisSize.min,
                children: [
                  Text(
                    title,
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 13),
                  ),
                  const SizedBox(height: 3),
                  Row(
                    children: [
                      if (loc.isNotEmpty)
                        Expanded(
                          child: Text(
                            loc,
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: const TextStyle(color: Colors.white70, fontSize: 11),
                          ),
                        )
                      else
                        const Spacer(),
                      const Icon(Icons.favorite, color: Colors.redAccent, size: 12),
                      const SizedBox(width: 3),
                      Text('$likes', style: const TextStyle(color: Colors.white, fontSize: 11, fontWeight: FontWeight.w600)),
                    ],
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _AdminReelPlayerPage extends StatefulWidget {
  final Map<String, dynamic> reel;
  final String mediaUrl;
  final Future<void> Function() onDelete;

  const _AdminReelPlayerPage({
    required this.reel,
    required this.mediaUrl,
    required this.onDelete,
  });

  @override
  State<_AdminReelPlayerPage> createState() => _AdminReelPlayerPageState();
}

class _AdminReelPlayerPageState extends State<_AdminReelPlayerPage> {
  VideoPlayerController? _ctrl;
  bool _ready = false;
  bool _muted = kIsWeb;
  String? _err;

  @override
  void initState() {
    super.initState();
    if (!kIsWeb && widget.reel['mediaType'] == 'VIDEO' && widget.mediaUrl.isNotEmpty) {
      _init();
    }
  }

  Future<void> _init() async {
    try {
      final c = VideoPlayerController.networkUrl(Uri.parse(widget.mediaUrl));
      _ctrl = c;
      await c.initialize();
      await c.setLooping(true);
      await c.setVolume(_muted ? 0 : 1);
      await c.play();
      if (mounted) setState(() => _ready = true);
    } catch (e) {
      if (mounted) setState(() => _err = e.toString());
    }
  }

  @override
  void dispose() {
    _ctrl?.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final isVideo = widget.reel['mediaType'] == 'VIDEO';
    return Scaffold(
      backgroundColor: Colors.black,
      appBar: AppBar(
        backgroundColor: Colors.black,
        foregroundColor: Colors.white,
        title: Text(widget.reel['title']?.toString() ?? 'Reel'),
        actions: [
          if (isVideo && _ready && _ctrl != null)
            IconButton(
              icon: Icon(_muted ? Icons.volume_off : Icons.volume_up),
              onPressed: () {
                setState(() {
                  _muted = !_muted;
                  _ctrl!.setVolume(_muted ? 0 : 1);
                });
              },
            ),
          IconButton(
            icon: const Icon(Icons.delete_outline, color: Colors.redAccent),
            onPressed: () async {
              await widget.onDelete();
              if (context.mounted) Navigator.pop(context);
            },
          ),
        ],
      ),
      body: Stack(
        fit: StackFit.expand,
        children: [
          if (isVideo && kIsWeb && widget.mediaUrl.isNotEmpty)
            WebVideoPlayer(
              url: widget.mediaUrl,
              autoPlay: true,
              muted: _muted,
              showControls: true,
              fit: BoxFit.contain,
            )
          else if (isVideo && _ready && _ctrl != null)
            GestureDetector(
              onTap: () => setState(() => _ctrl!.value.isPlaying ? _ctrl!.pause() : _ctrl!.play()),
              child: Center(
                child: AspectRatio(
                  aspectRatio: _ctrl!.value.aspectRatio,
                  child: VideoPlayer(_ctrl!),
                ),
              ),
            )
          else if (!isVideo)
            InteractiveViewer(
              child: Image.network(widget.mediaUrl, fit: BoxFit.contain),
            )
          else if (_err != null)
            Center(
              child: Padding(
                padding: const EdgeInsets.all(24),
                child: Text(_err!, style: const TextStyle(color: Colors.amberAccent), textAlign: TextAlign.center),
              ),
            )
          else
            const Center(child: CircularProgressIndicator(color: Color(0xFFFCD34D))),
          Positioned(
            left: 16,
            right: 16,
            bottom: 24,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                if ((widget.reel['location']?.toString() ?? '').isNotEmpty)
                  Text(
                    '📍 ${widget.reel['location']} • ${widget.reel['category'] ?? 'Residential'}',
                    style: const TextStyle(color: Color(0xFFFCD34D), fontWeight: FontWeight.w600, fontSize: 13),
                  ),
                const SizedBox(height: 4),
                Text(
                  widget.reel['title']?.toString() ?? '',
                  style: const TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.bold),
                ),
                if ((widget.reel['caption']?.toString() ?? '').isNotEmpty) ...[
                  const SizedBox(height: 4),
                  Text(widget.reel['caption'], style: const TextStyle(color: Colors.white70, fontSize: 14)),
                ],
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _ReelComposerPage extends StatefulWidget {
  final StaffApiClient api;
  final XFile file;
  final bool isVideo;

  const _ReelComposerPage({
    required this.api,
    required this.file,
    required this.isVideo,
  });

  @override
  State<_ReelComposerPage> createState() => _ReelComposerPageState();
}

class _ReelComposerPageState extends State<_ReelComposerPage> {
  final _titleCtrl = TextEditingController();
  final _locCtrl = TextEditingController();
  final _capCtrl = TextEditingController();
  String _category = 'Residential';
  bool _uploading = false;
  String? _errMsg;

  VideoPlayerController? _videoCtrl;
  bool _videoReady = false;
  bool _muted = kIsWeb;
  String? _videoErr;
  Uint8List? _bytes;
  String _sizeLabel = '';

  @override
  void initState() {
    super.initState();
    _initMedia();
  }

  Future<void> _initMedia() async {
    try {
      final b = await widget.file.readAsBytes();
      final mb = (b.length / (1024 * 1024)).toStringAsFixed(1);
      if (mounted) {
        setState(() {
          _bytes = b;
          _sizeLabel = '$mb MB';
        });
      }
    } catch (_) {}

    if (!kIsWeb && widget.isVideo) {
      try {
        final ctrl = kIsWeb
            ? VideoPlayerController.networkUrl(Uri.parse(widget.file.path))
            : VideoPlayerController.file(File(widget.file.path));
        _videoCtrl = ctrl;
        await ctrl.initialize();
        await ctrl.setLooping(true);
        await ctrl.setVolume(_muted ? 0 : 1);
        await ctrl.play();
        if (mounted) {
          setState(() => _videoReady = true);
        }
      } catch (e) {
        if (mounted) {
          setState(() => _videoErr = e.toString());
        }
      }
    }
  }

  @override
  void dispose() {
    _videoCtrl?.dispose();
    _titleCtrl.dispose();
    _locCtrl.dispose();
    _capCtrl.dispose();
    super.dispose();
  }

  Future<void> _publish() async {
    final title = _titleCtrl.text.trim();
    if (title.isEmpty) {
      setState(() => _errMsg = 'Please enter a title for your reel.');
      return;
    }
    setState(() {
      _uploading = true;
      _errMsg = null;
    });
    try {
      final bytes = _bytes ?? await widget.file.readAsBytes();
      final fallbackName = widget.file.name.contains('.')
          ? widget.file.name
          : (widget.isVideo ? 'reel.mp4' : 'photo.jpg');
      await widget.api.uploadReel(
        bytes: bytes,
        filename: fallbackName,
        title: title,
        location: _locCtrl.text.trim(),
        category: _category,
        caption: _capCtrl.text.trim(),
      );
      if (mounted) Navigator.pop(context, true);
    } catch (e) {
      if (mounted) {
        setState(() {
          _uploading = false;
          _errMsg = e.toString().replaceFirst('Exception: ', '');
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF6F5F2),
      appBar: AppBar(
        backgroundColor: const Color(0xFF181614),
        foregroundColor: Colors.white,
        elevation: 0,
        title: Text(
          widget.isVideo ? 'New Reel' : 'New Project Photo',
          style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 18),
        ),
        actions: [
          Padding(
            padding: const EdgeInsets.only(right: 10),
            child: TextButton(
              onPressed: _uploading ? null : _publish,
              child: Text(
                _uploading ? 'Sharing...' : 'Share',
                style: const TextStyle(
                  color: Color(0xFFFCD34D),
                  fontWeight: FontWeight.bold,
                  fontSize: 16,
                ),
              ),
            ),
          ),
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            // Instagram-style Media Preview Box
            Container(
              height: 290,
              decoration: BoxDecoration(
                color: const Color(0xFF11100F),
                borderRadius: BorderRadius.circular(20),
                boxShadow: const [BoxShadow(color: Color(0x22000000), blurRadius: 12, offset: Offset(0, 4))],
              ),
              clipBehavior: Clip.antiAlias,
              child: Stack(
                fit: StackFit.expand,
                children: [
                  if (widget.isVideo && kIsWeb)
                    WebVideoPlayer(
                      url: widget.file.path,
                      autoPlay: true,
                      muted: _muted,
                      showControls: true,
                      fit: BoxFit.contain,
                    )
                  else if (widget.isVideo && _videoReady && _videoCtrl != null)
                    GestureDetector(
                      onTap: () {
                        setState(() {
                          _videoCtrl!.value.isPlaying ? _videoCtrl!.pause() : _videoCtrl!.play();
                        });
                      },
                      child: Center(
                        child: AspectRatio(
                          aspectRatio: _videoCtrl!.value.aspectRatio,
                          child: VideoPlayer(_videoCtrl!),
                        ),
                      ),
                    )
                  else if (!widget.isVideo && _bytes != null)
                    Image.memory(
                      _bytes!,
                      fit: BoxFit.cover,
                    )
                  else
                    Center(
                      child: Column(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Icon(
                            widget.isVideo ? Icons.movie_creation_outlined : Icons.image_outlined,
                            color: const Color(0xFFFCD34D),
                            size: 48,
                          ),
                          const SizedBox(height: 8),
                          Text(
                            widget.file.name,
                            style: const TextStyle(color: Colors.white70, fontSize: 13),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                          ),
                          if (_videoErr != null) ...[
                            const SizedBox(height: 6),
                            Padding(
                              padding: const EdgeInsets.symmetric(horizontal: 20),
                              child: Text(
                                _videoErr!,
                                style: const TextStyle(color: Colors.amberAccent, fontSize: 11),
                                textAlign: TextAlign.center,
                                maxLines: 2,
                                overflow: TextOverflow.ellipsis,
                              ),
                            ),
                          ],
                        ],
                      ),
                    ),
                  // Top-left Reel badge
                  Positioned(
                    top: 12,
                    left: 12,
                    child: Container(
                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
                      decoration: BoxDecoration(
                        color: Colors.black54,
                        borderRadius: BorderRadius.circular(999),
                      ),
                      child: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Icon(
                            widget.isVideo ? Icons.play_circle_filled : Icons.photo_camera,
                            color: const Color(0xFFFCD34D),
                            size: 16,
                          ),
                          const SizedBox(width: 5),
                          Text(
                            _sizeLabel.isEmpty ? (widget.isVideo ? 'Video Reel' : 'Photo') : '${widget.isVideo ? 'Reel' : 'Photo'} • $_sizeLabel',
                            style: const TextStyle(color: Colors.white, fontSize: 12, fontWeight: FontWeight.w600),
                          ),
                        ],
                      ),
                    ),
                  ),
                  // Mute/Play overlay for Video
                  if (widget.isVideo && _videoReady && _videoCtrl != null)
                    Positioned(
                      bottom: 12,
                      right: 12,
                      child: Row(
                        children: [
                          CircleAvatar(
                            radius: 18,
                            backgroundColor: Colors.black54,
                            child: IconButton(
                              padding: EdgeInsets.zero,
                              iconSize: 18,
                              color: Colors.white,
                              icon: Icon(_videoCtrl!.value.isPlaying ? Icons.pause : Icons.play_arrow),
                              onPressed: () {
                                setState(() {
                                  _videoCtrl!.value.isPlaying ? _videoCtrl!.pause() : _videoCtrl!.play();
                                });
                              },
                            ),
                          ),
                          const SizedBox(width: 8),
                          CircleAvatar(
                            radius: 18,
                            backgroundColor: Colors.black54,
                            child: IconButton(
                              padding: EdgeInsets.zero,
                              iconSize: 18,
                              color: Colors.white,
                              icon: Icon(_muted ? Icons.volume_off : Icons.volume_up),
                              onPressed: () {
                                setState(() {
                                  _muted = !_muted;
                                  _videoCtrl!.setVolume(_muted ? 0 : 1);
                                });
                              },
                            ),
                          ),
                        ],
                      ),
                    ),
                ],
              ),
            ),
            const SizedBox(height: 16),
            // Form Card
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(20),
                border: Border.all(color: Colors.black12),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  if (_errMsg != null)
                    Container(
                      padding: const EdgeInsets.all(10),
                      margin: const EdgeInsets.only(bottom: 12),
                      decoration: BoxDecoration(
                        color: Colors.red.shade50,
                        borderRadius: BorderRadius.circular(10),
                        border: Border.all(color: Colors.red.shade200),
                      ),
                      child: Text(_errMsg!, style: TextStyle(color: Colors.red.shade700, fontSize: 13)),
                    ),
                  TextField(
                    controller: _titleCtrl,
                    decoration: const InputDecoration(
                      labelText: 'Reel Title *',
                      hintText: 'e.g. ECR Villa Elevation Walkthrough',
                      border: OutlineInputBorder(),
                    ),
                  ),
                  const SizedBox(height: 12),
                  TextField(
                    controller: _locCtrl,
                    decoration: const InputDecoration(
                      labelText: 'Project Location',
                      hintText: 'e.g. ECR, Chennai',
                      border: OutlineInputBorder(),
                    ),
                  ),
                  const SizedBox(height: 12),
                  DropdownButtonFormField<String>(
                    initialValue: _category,
                    items: const ['Residential', 'Commercial', 'Interior', 'Site Progress']
                        .map((c) => DropdownMenuItem(value: c, child: Text(c)))
                        .toList(),
                    onChanged: (v) => setState(() => _category = v ?? 'Residential'),
                    decoration: const InputDecoration(
                      labelText: 'Category',
                      border: OutlineInputBorder(),
                    ),
                  ),
                  const SizedBox(height: 12),
                  TextField(
                    controller: _capCtrl,
                    maxLines: 3,
                    decoration: const InputDecoration(
                      labelText: 'Write a caption...',
                      alignLabelWithHint: true,
                      border: OutlineInputBorder(),
                    ),
                  ),
                  const SizedBox(height: 16),
                  SizedBox(
                    height: 50,
                    child: FilledButton.icon(
                      style: FilledButton.styleFrom(
                        backgroundColor: const Color(0xFF181614),
                        foregroundColor: const Color(0xFFFCD34D),
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                      ),
                      onPressed: _uploading ? null : _publish,
                      icon: _uploading
                          ? const SizedBox(
                              width: 18,
                              height: 18,
                              child: CircularProgressIndicator(strokeWidth: 2, color: Color(0xFFFCD34D)),
                            )
                          : const Icon(Icons.publish_rounded),
                      label: Text(
                        _uploading ? 'Uploading Reel...' : (widget.isVideo ? 'Share Reel' : 'Share Photo'),
                        style: const TextStyle(fontSize: 15, fontWeight: FontWeight.bold),
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
