import 'package:flutter/cupertino.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'screens/accounting_screen.dart';
import 'screens/attendance_tab.dart';
import 'screens/erp_records_screen.dart';
import 'screens/erp_report_screen.dart';
import 'screens/dashboard_tab.dart';
import 'screens/dpr_tab.dart';
import 'screens/login_screen.dart';
import 'screens/more_admin_tab.dart';
import 'screens/sites_tab.dart';
import 'services/api_client.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final api = StaffApiClient();
  await api.init();
  runApp(MinnalStaffApp(api: api));
}

class MinnalStaffApp extends StatefulWidget {
  final StaffApiClient api;
  const MinnalStaffApp({super.key, required this.api});

  @override
  State<MinnalStaffApp> createState() => _MinnalStaffAppState();
}

class _MinnalStaffAppState extends State<MinnalStaffApp> {
  int _selectedIndex = 0;
  final List<int> _tabHistory = [0];

  @override
  void initState() {
    super.initState();
    widget.api.onUnauthorized = () {
      if (mounted) {
        setState(() {
          _selectedIndex = 0;
          _tabHistory
            ..clear()
            ..add(0);
        });
      }
    };
  }

  void _selectSection(int idx, {bool closeDrawer = false, BuildContext? drawerCtx}) {
    setState(() {
      _selectedIndex = idx;
      if (_tabHistory.isEmpty || _tabHistory.last != idx) {
        _tabHistory.add(idx);
      }
    });
    if (closeDrawer && drawerCtx != null) {
      Navigator.pop(drawerCtx);
    }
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
        _selectedIndex = _tabHistory.last;
      });
      return;
    }
    final shouldExit = await showDialog<bool>(
      context: navCtx,
      builder: (ctx) => AlertDialog(
        backgroundColor: Colors.white,
        title: const Text('Exit App?', style: TextStyle(fontWeight: FontWeight.bold)),
        content: const Text('Are you sure you want to exit Minnal Constructions ERP?'),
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
  Widget build(BuildContext context) {
    final loggedIn = widget.api.accessToken != null;
    final roles = ((widget.api.currentUser?['roles'] as List<dynamic>?) ?? []).map((e) => e.toString()).toList();
    final isAdmin = roles.contains('SUPER_ADMIN') || roles.contains('ADMIN');
    final isManager = roles.contains('PROJECT_MANAGER');
    final headerSubtitle = isAdmin ? 'ADMIN ERP' : (isManager ? 'SITE MANAGER ERP' : 'STAFF ERP');
    final fullName = widget.api.currentUser?['fullName']?.toString() ?? 'User';

    final navGroups = <Map<String, dynamic>>[
      {
        'items': [
          {'index': 0, 'label': 'Dashboard', 'icon': Icons.dashboard_outlined},
        ],
      },
      {
        'header': 'PROJECTS',
        'items': [
          {'index': 4, 'label': 'Projects', 'icon': Icons.apartment_outlined},
          {'index': 3, 'label': 'Quotations', 'icon': Icons.description_outlined},
          {'index': 1, 'label': 'Enquiries', 'icon': Icons.inbox_outlined},
          {'index': 5, 'label': 'Site Reports (DPR)', 'icon': Icons.assignment_outlined},
        ],
      },
      {
        'header': 'PURCHASE & SALES',
        'items': [
          {'index': 12, 'label': 'Purchase bills', 'icon': Icons.receipt_long_outlined},
          {'index': 13, 'label': 'Client bills', 'icon': Icons.request_quote_outlined},
        ],
      },
      {
        'header': 'MONEY',
        'items': [
          {'index': 14, 'label': 'Customer receipts', 'icon': Icons.call_received},
          {'index': 15, 'label': 'Supplier payments', 'icon': Icons.call_made},
          {'index': 16, 'label': 'Expenses', 'icon': Icons.currency_rupee},
          {'index': 17, 'label': 'Other income', 'icon': Icons.savings_outlined},
        ],
      },
      {
        'header': 'LABOUR',
        'items': [
          {'index': 8, 'label': 'Daily attendance', 'icon': Icons.location_on_outlined},
          {'index': 18, 'label': 'Wage sheets', 'icon': Icons.receipt_outlined},
          {'index': 19, 'label': 'Subcontract labour', 'icon': Icons.handyman_outlined},
          {'index': 20, 'label': 'Workers', 'icon': Icons.groups_outlined},
          {'index': 7, 'label': 'Employees', 'icon': Icons.engineering_outlined},
        ],
      },
      {
        'header': 'MASTERS',
        'items': [
          {'index': 2, 'label': 'Customers', 'icon': Icons.people_outline},
          {'index': 21, 'label': 'Suppliers', 'icon': Icons.local_shipping_outlined},
          {'index': 22, 'label': 'Items & work types', 'icon': Icons.layers_outlined},
          {'index': 23, 'label': 'Item categories', 'icon': Icons.category_outlined},
          {'index': 6, 'label': 'Materials & Stock', 'icon': Icons.inventory_2_outlined},
          {'index': 24, 'label': 'Bank accounts', 'icon': Icons.account_balance_outlined},
          {'index': 25, 'label': 'Expense & income heads', 'icon': Icons.menu_book_outlined},
        ],
      },
      {
        'header': 'SETTINGS',
        'items': [
          {'index': 9, 'label': 'Users', 'icon': Icons.verified_user_outlined},
          {'index': 26, 'label': 'Document numbers', 'icon': Icons.tag},
          {'index': 27, 'label': 'Company details', 'icon': Icons.business_outlined},
          {'index': 10, 'label': 'Project Reels', 'icon': Icons.video_library_outlined},
        ],
      },
      {
        'header': 'REPORTS',
        'items': [
          {'index': 28, 'label': 'Construction MIS', 'icon': Icons.bar_chart},
          {'index': 29, 'label': 'Purchase report', 'icon': Icons.receipt_long_outlined},
          {'index': 30, 'label': 'Monthly purchase report', 'icon': Icons.calendar_month_outlined},
          {'index': 31, 'label': 'Daily transaction log', 'icon': Icons.list_alt},
          {'index': 32, 'label': 'Project ledger', 'icon': Icons.book_outlined},
          {'index': 33, 'label': 'Client ledger', 'icon': Icons.person_search_outlined},
          {'index': 34, 'label': 'Supplier ledger', 'icon': Icons.local_shipping_outlined},
          {'index': 35, 'label': 'Bank ledger', 'icon': Icons.account_balance_outlined},
          {'index': 36, 'label': 'Outstanding report', 'icon': Icons.pending_actions},
          {'index': 37, 'label': 'Supplier dues', 'icon': Icons.call_made},
          {'index': 38, 'label': 'Client balances', 'icon': Icons.call_received},
          {'index': 39, 'label': 'Cash & bank book', 'icon': Icons.account_balance_wallet_outlined},
          {'index': 40, 'label': 'Spend by category', 'icon': Icons.pie_chart_outline},
          {'index': 41, 'label': 'Labour cost', 'icon': Icons.engineering_outlined},
        ],
      },
      {
        'header': 'CONTROL',
        'items': [
          {'index': 9, 'label': 'Roles & rights', 'icon': Icons.admin_panel_settings_outlined},
          {'index': 42, 'label': 'Activity log', 'icon': Icons.history},
        ],
      },
    ];

    Widget buildSidebar(BuildContext? drawerCtx, bool isDrawer) {
      return Container(
        width: 250,
        color: const Color(0xFF181614),
        child: SafeArea(
          child: Column(
            children: [
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
                decoration: const BoxDecoration(border: Border(bottom: BorderSide(color: Colors.white12))),
                child: Row(
                  children: [
                    ClipRRect(
                      borderRadius: BorderRadius.circular(8),
                      child: Image.asset('assets/images/minnal-logo.jpg', height: 36, width: 36, fit: BoxFit.cover),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text('Minnal Constructions', style: TextStyle(color: Colors.white, fontSize: 13, fontWeight: FontWeight.bold), overflow: TextOverflow.ellipsis),
                          Text(headerSubtitle, style: const TextStyle(color: Color(0xFFF59E0B), fontSize: 10, letterSpacing: 1)),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
              Expanded(
                child: ListView(
                  padding: const EdgeInsets.all(10),
                  children: navGroups.expand((grp) {
                    final header = grp['header'] as String?;
                    final items = grp['items'] as List<Map<String, dynamic>>;
                    return [
                      if (header != null)
                        Padding(
                          padding: const EdgeInsets.fromLTRB(12, 12, 12, 4),
                          child: Text(
                            header,
                            style: const TextStyle(
                              color: Colors.white38,
                              fontSize: 10,
                              fontWeight: FontWeight.bold,
                              letterSpacing: 1.0,
                            ),
                          ),
                        ),
                      ...items.map((item) {
                        final idx = item['index'] as int;
                        final active = _selectedIndex == idx;
                        return Container(
                          margin: const EdgeInsets.only(bottom: 2),
                          decoration: BoxDecoration(
                            color: active ? const Color(0xFFB86628).withValues(alpha: 0.22) : Colors.transparent,
                            borderRadius: BorderRadius.circular(10),
                            border: active ? const Border(left: BorderSide(color: Color(0xFFF59E0B), width: 3)) : null,
                          ),
                          child: ListTile(
                            dense: true,
                            visualDensity: const VisualDensity(vertical: -1),
                            leading: Icon(item['icon'] as IconData, color: active ? const Color(0xFFF59E0B) : Colors.white60, size: 19),
                            title: Text(
                              item['label'] as String,
                              style: TextStyle(
                                color: active ? const Color(0xFFF59E0B) : Colors.white70,
                                fontSize: 13,
                                fontWeight: active ? FontWeight.bold : FontWeight.w500,
                              ),
                            ),
                            onTap: () => _selectSection(idx, closeDrawer: isDrawer, drawerCtx: drawerCtx),
                          ),
                        );
                      }),
                    ];
                  }).toList(),
                ),
              ),
              Container(
                padding: const EdgeInsets.all(14),
                decoration: const BoxDecoration(
                  color: Color(0xFF141210),
                  border: Border(top: BorderSide(color: Colors.white12)),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Text(fullName, style: const TextStyle(color: Colors.white, fontSize: 12, fontWeight: FontWeight.w600), overflow: TextOverflow.ellipsis),
                    const SizedBox(height: 8),
                    FilledButton.icon(
                      onPressed: () async {
                        if (isDrawer && drawerCtx != null) Navigator.pop(drawerCtx);
                        await widget.api.logout();
                        setState(() => _selectedIndex = 0);
                      },
                      icon: const Icon(Icons.logout, size: 15, color: Color(0xFFF59E0B)),
                      label: const Text('Sign Out', style: TextStyle(fontSize: 12)),
                      style: FilledButton.styleFrom(backgroundColor: Colors.white10, foregroundColor: Colors.white),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      );
    }

    final pages = <Widget>[
      DashboardTab(api: widget.api, onNavigateIndex: (i) => _selectSection(i)),
      EnquiriesScreen(api: widget.api),
      CustomersScreen(api: widget.api),
      QuotationsScreen(api: widget.api),
      SitesTab(api: widget.api),
      DprTab(api: widget.api),
      MaterialsScreen(api: widget.api),
      EmployeesScreen(api: widget.api),
      AttendanceTab(api: widget.api),
      UsersScreen(api: widget.api),
      ReelsAdminScreen(api: widget.api),
      MoreAdminTab(api: widget.api),
      AccountingScreen(key: const ValueKey('PURCHASE_BILL'), api: widget.api, mode: 'PURCHASE_BILL'),
      AccountingScreen(key: const ValueKey('CLIENT_BILL'), api: widget.api, mode: 'CLIENT_BILL'),
      AccountingScreen(key: const ValueKey('CUSTOMER_RECEIPT'), api: widget.api, mode: 'CUSTOMER_RECEIPT'),
      AccountingScreen(key: const ValueKey('SUPPLIER_PAYMENT'), api: widget.api, mode: 'SUPPLIER_PAYMENT'),
      AccountingScreen(key: const ValueKey('EXPENSE'), api: widget.api, mode: 'EXPENSE'),
      AccountingScreen(key: const ValueKey('OTHER_INCOME'), api: widget.api, mode: 'OTHER_INCOME'),
      ErpRecordsScreen(key: const ValueKey('WAGE_SHEET'), api: widget.api, recordType: 'WAGE_SHEET', title: 'Wage sheets', titleLabel: 'Worker / Gang Name *', codeLabel: 'Sheet No', subtitleLabel: 'Trade / Days', amountLabel: 'Total Wage (₹)', showProject: true),
      ErpRecordsScreen(key: const ValueKey('SUBCONTRACT_LABOUR'), api: widget.api, recordType: 'SUBCONTRACT_LABOUR', title: 'Subcontract labour', titleLabel: 'Contractor Name *', codeLabel: 'Work Order No', subtitleLabel: 'Work Scope', amountLabel: 'Bill Amount (₹)', showProject: true),
      ErpRecordsScreen(key: const ValueKey('WORKER'), api: widget.api, recordType: 'WORKER', title: 'Workers', titleLabel: 'Worker Name *', codeLabel: 'Phone / ID', subtitleLabel: 'Trade / Skill', amountLabel: 'Daily Rate (₹)', showProject: true),
      ErpRecordsScreen(key: const ValueKey('SUPPLIER'), api: widget.api, recordType: 'SUPPLIER', title: 'Suppliers', titleLabel: 'Supplier Name *', codeLabel: 'GSTIN / Phone', subtitleLabel: 'Materials / City'),
      ErpRecordsScreen(key: const ValueKey('ITEM_WORK_TYPE'), api: widget.api, recordType: 'ITEM_WORK_TYPE', title: 'Items & work types', titleLabel: 'Item / Work Name *', codeLabel: 'Unit', subtitleLabel: 'Category', amountLabel: 'Rate (₹)'),
      ErpRecordsScreen(key: const ValueKey('ITEM_CATEGORY'), api: widget.api, recordType: 'ITEM_CATEGORY', title: 'Item categories', titleLabel: 'Category Name *', codeLabel: 'Code', subtitleLabel: 'Description'),
      ErpRecordsScreen(key: const ValueKey('BANK_ACCOUNT'), api: widget.api, recordType: 'BANK_ACCOUNT', title: 'Bank accounts', titleLabel: 'Bank & Account *', codeLabel: 'Account No', subtitleLabel: 'IFSC & Branch', amountLabel: 'Balance (₹)'),
      ErpRecordsScreen(key: const ValueKey('HEAD_CATEGORY'), api: widget.api, recordType: 'HEAD_CATEGORY', title: 'Expense & income heads', titleLabel: 'Head Name *', codeLabel: 'Type', subtitleLabel: 'Group / Notes'),
      ErpRecordsScreen(key: const ValueKey('DOC_NUMBER'), api: widget.api, recordType: 'DOC_NUMBER', title: 'Document numbers', titleLabel: 'Document Type *', codeLabel: 'Prefix', subtitleLabel: 'Next Number'),
      ErpRecordsScreen(key: const ValueKey('COMPANY_DETAILS'), api: widget.api, recordType: 'COMPANY_DETAILS', title: 'Company details', titleLabel: 'Company / Field *', codeLabel: 'GSTIN / PAN', subtitleLabel: 'Address / Contact'),
      ErpReportScreen(key: const ValueKey('CONSTRUCTION_MIS'), api: widget.api, reportKey: 'CONSTRUCTION_MIS', title: 'Construction MIS'),
      ErpReportScreen(key: const ValueKey('PURCHASE_REPORT'), api: widget.api, reportKey: 'PURCHASE_REPORT', title: 'Purchase report'),
      ErpReportScreen(key: const ValueKey('MONTHLY_PURCHASE_REPORT'), api: widget.api, reportKey: 'MONTHLY_PURCHASE_REPORT', title: 'Monthly purchase report'),
      ErpReportScreen(key: const ValueKey('DAILY_TRANSACTION_LOG'), api: widget.api, reportKey: 'DAILY_TRANSACTION_LOG', title: 'Daily transaction log'),
      ErpReportScreen(key: const ValueKey('PROJECT_LEDGER'), api: widget.api, reportKey: 'PROJECT_LEDGER', title: 'Project ledger'),
      ErpReportScreen(key: const ValueKey('CLIENT_LEDGER'), api: widget.api, reportKey: 'CLIENT_LEDGER', title: 'Client ledger'),
      ErpReportScreen(key: const ValueKey('SUPPLIER_LEDGER'), api: widget.api, reportKey: 'SUPPLIER_LEDGER', title: 'Supplier ledger'),
      ErpReportScreen(key: const ValueKey('BANK_LEDGER'), api: widget.api, reportKey: 'BANK_LEDGER', title: 'Bank ledger'),
      ErpReportScreen(key: const ValueKey('OUTSTANDING_REPORT'), api: widget.api, reportKey: 'OUTSTANDING_REPORT', title: 'Outstanding report'),
      ErpReportScreen(key: const ValueKey('SUPPLIER_DUES'), api: widget.api, reportKey: 'SUPPLIER_DUES', title: 'Supplier dues'),
      ErpReportScreen(key: const ValueKey('CLIENT_BALANCES'), api: widget.api, reportKey: 'CLIENT_BALANCES', title: 'Client balances'),
      ErpReportScreen(key: const ValueKey('CASH_BANK_BOOK'), api: widget.api, reportKey: 'CASH_BANK_BOOK', title: 'Cash & bank book'),
      ErpReportScreen(key: const ValueKey('SPEND_BY_CATEGORY'), api: widget.api, reportKey: 'SPEND_BY_CATEGORY', title: 'Spend by category'),
      ErpReportScreen(key: const ValueKey('LABOUR_COST'), api: widget.api, reportKey: 'LABOUR_COST', title: 'Labour cost'),
      ErpReportScreen(key: const ValueKey('ACTIVITY_LOG'), api: widget.api, reportKey: 'ACTIVITY_LOG', title: 'Activity log'),
    ];

    return MaterialApp(
      title: 'Minnal Constructions ERP',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(seedColor: const Color(0xFFB86628)),
        scaffoldBackgroundColor: const Color(0xFFF3EFE8),
        useMaterial3: true,
        pageTransitionsTheme: const PageTransitionsTheme(
          builders: {
            TargetPlatform.android: CupertinoPageTransitionsBuilder(),
            TargetPlatform.iOS: CupertinoPageTransitionsBuilder(),
          },
        ),
      ),
      home: !loggedIn
          ? LoginScreen(api: widget.api, onLoginSuccess: () => setState(() {
                _selectedIndex = 0;
                _tabHistory
                  ..clear()
                  ..add(0);
              }))
          : LayoutBuilder(
              builder: (ctx, constraints) {
                final isWide = constraints.maxWidth >= 900;
                const bottomIndices = [0, 4, 5, 8, 10];
                final activeBottomIdx = bottomIndices.indexOf(_selectedIndex);
                return PopScope(
                  canPop: false,
                  onPopInvokedWithResult: (didPop, _) {
                    if (!didPop) _handleBack(ctx);
                  },
                  child: Scaffold(
                  endDrawer: isWide ? null : Drawer(child: Builder(builder: (dCtx) => buildSidebar(dCtx, true))),
                  bottomNavigationBar: isWide
                      ? null
                      : NavigationBar(
                          backgroundColor: Colors.white,
                          indicatorColor: const Color(0xFFF59E0B).withValues(alpha: 0.22),
                          selectedIndex: activeBottomIdx == -1 ? 0 : activeBottomIdx,
                          onDestinationSelected: (i) => _selectSection(bottomIndices[i]),
                          destinations: const [
                            NavigationDestination(
                              icon: Icon(Icons.dashboard_outlined),
                              selectedIcon: Icon(Icons.dashboard, color: Color(0xFFB86628)),
                              label: 'Home',
                            ),
                            NavigationDestination(
                              icon: Icon(Icons.apartment_outlined),
                              selectedIcon: Icon(Icons.apartment, color: Color(0xFFB86628)),
                              label: 'Sites',
                            ),
                            NavigationDestination(
                              icon: Icon(Icons.camera_alt_outlined),
                              selectedIcon: Icon(Icons.camera_alt, color: Color(0xFFB86628)),
                              label: 'DPR',
                            ),
                            NavigationDestination(
                              icon: Icon(Icons.fingerprint),
                              selectedIcon: Icon(Icons.fingerprint, color: Color(0xFFB86628)),
                              label: 'Attend',
                            ),
                            NavigationDestination(
                              icon: Icon(Icons.video_library_outlined),
                              selectedIcon: Icon(Icons.video_library, color: Color(0xFFB86628)),
                              label: 'Reels',
                            ),
                          ],
                        ),
                  appBar: isWide
                      ? null
                      : AppBar(
                          automaticallyImplyLeading: false,
                          backgroundColor: const Color(0xFF181614),
                          foregroundColor: Colors.white,
                          title: Row(
                            children: [
                              ClipRRect(
                                borderRadius: BorderRadius.circular(8),
                                child: Image.asset('assets/images/minnal-logo.jpg', height: 32, width: 32, fit: BoxFit.cover),
                              ),
                              const SizedBox(width: 10),
                              Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  const Text('Minnal Constructions', style: TextStyle(fontSize: 15, fontWeight: FontWeight.bold)),
                                  Text(headerSubtitle, style: const TextStyle(fontSize: 10, color: Color(0xFFF59E0B))),
                                ],
                              ),
                            ],
                          ),
                          actions: [
                            Builder(
                              builder: (bCtx) => IconButton(
                                tooltip: 'Menu',
                                icon: const Icon(Icons.menu, color: Colors.white),
                                onPressed: () => Scaffold.of(bCtx).openEndDrawer(),
                              ),
                            ),
                          ],
                        ),
                  body: Row(
                    children: [
                      if (isWide) buildSidebar(null, false),
                      Expanded(
                        child: Column(
                          children: [
                            if (isWide)
                              Container(
                                height: 60,
                                padding: const EdgeInsets.symmetric(horizontal: 20),
                                decoration: const BoxDecoration(
                                  color: Color(0xFF181614),
                                  border: Border(bottom: BorderSide(color: Colors.white12)),
                                ),
                                child: Row(
                                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                  children: [
                                    const Row(
                                      children: [
                                        CircleAvatar(radius: 4, backgroundColor: Color(0xFF34D399)),
                                        SizedBox(width: 8),
                                        Text('Operations & Project Management', style: TextStyle(color: Colors.white, fontSize: 13, fontWeight: FontWeight.w500)),
                                      ],
                                    ),
                                    Container(
                                      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 5),
                                      decoration: BoxDecoration(
                                        color: const Color(0xFFF59E0B).withValues(alpha: 0.15),
                                        borderRadius: BorderRadius.circular(20),
                                        border: Border.all(color: const Color(0xFFF59E0B).withValues(alpha: 0.35)),
                                      ),
                                      child: Text(roles.join(', '), style: const TextStyle(color: Color(0xFFFCD34D), fontSize: 11, fontWeight: FontWeight.bold)),
                                    ),
                                  ],
                                ),
                              ),
                            Expanded(
                              child: Stack(
                                children: [
                                  pages[_selectedIndex],
                                  if (!isWide)
                                    Positioned(
                                      left: 0,
                                      top: 0,
                                      bottom: 0,
                                      width: 24,
                                      child: GestureDetector(
                                        behavior: HitTestBehavior.translucent,
                                        onHorizontalDragEnd: (details) {
                                          if ((details.primaryVelocity ?? 0) > 250) {
                                            _handleBack(ctx);
                                          }
                                        },
                                      ),
                                    ),
                                ],
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
                );
              },
            ),
    );
  }
}
