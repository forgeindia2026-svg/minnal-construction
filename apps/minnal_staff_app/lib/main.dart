import 'package:flutter/material.dart';
import 'screens/attendance_tab.dart';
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

  @override
  void initState() {
    super.initState();
    widget.api.onUnauthorized = () {
      if (mounted) setState(() => _selectedIndex = 0);
    };
  }

  void _selectSection(int idx, {bool closeDrawer = false, BuildContext? drawerCtx}) {
    setState(() => _selectedIndex = idx);
    if (closeDrawer && drawerCtx != null) {
      Navigator.pop(drawerCtx);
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

    final navItems = <Map<String, dynamic>>[
      {'label': 'Dashboard', 'icon': Icons.dashboard_outlined},
      {'label': 'Enquiries', 'icon': Icons.inbox_outlined},
      {'label': 'Customers', 'icon': Icons.people_outline},
      {'label': 'Quotations', 'icon': Icons.description_outlined},
      {'label': 'Sites', 'icon': Icons.apartment_outlined},
      {'label': 'Site Reports (DPR)', 'icon': Icons.assignment_outlined},
      {'label': 'Materials & Stock', 'icon': Icons.inventory_2_outlined},
      {'label': 'Employees', 'icon': Icons.engineering_outlined},
      {'label': 'Attendance & GPS', 'icon': Icons.location_on_outlined},
      {'label': 'Users & Roles', 'icon': Icons.verified_user_outlined},
      {'label': 'Project Reels', 'icon': Icons.video_library_outlined},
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
                child: ListView.builder(
                  padding: const EdgeInsets.all(10),
                  itemCount: navItems.length,
                  itemBuilder: (_, idx) {
                    final item = navItems[idx];
                    final active = _selectedIndex == idx;
                    return Container(
                      margin: const EdgeInsets.only(bottom: 4),
                      decoration: BoxDecoration(
                        color: active ? const Color(0xFFB86628).withValues(alpha: 0.22) : Colors.transparent,
                        borderRadius: BorderRadius.circular(10),
                        border: active ? const Border(left: BorderSide(color: Color(0xFFF59E0B), width: 3)) : null,
                      ),
                      child: ListTile(
                        dense: true,
                        leading: Icon(item['icon'] as IconData, color: active ? const Color(0xFFF59E0B) : Colors.white60, size: 20),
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
                  },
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
    ];

    return MaterialApp(
      title: 'Minnal Constructions ERP',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(seedColor: const Color(0xFFB86628)),
        scaffoldBackgroundColor: const Color(0xFFF3EFE8),
        useMaterial3: true,
      ),
      home: !loggedIn
          ? LoginScreen(api: widget.api, onLoginSuccess: () => setState(() => _selectedIndex = 0))
          : LayoutBuilder(
              builder: (ctx, constraints) {
                final isWide = constraints.maxWidth >= 900;
                const bottomIndices = [0, 4, 5, 8, 11];
                final activeBottomIdx = bottomIndices.indexOf(_selectedIndex);
                return Scaffold(
                  drawer: null,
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
                              icon: Icon(Icons.grid_view_outlined),
                              selectedIcon: Icon(Icons.grid_view_rounded, color: Color(0xFFB86628)),
                              label: 'More',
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
                            IconButton(
                              tooltip: 'Sign Out',
                              icon: const Icon(Icons.logout, color: Color(0xFFF59E0B), size: 20),
                              onPressed: () async {
                                await widget.api.logout();
                                setState(() => _selectedIndex = 0);
                              },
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
                            Expanded(child: pages[_selectedIndex]),
                          ],
                        ),
                      ),
                    ],
                  ),
                );
              },
            ),
    );
  }
}
