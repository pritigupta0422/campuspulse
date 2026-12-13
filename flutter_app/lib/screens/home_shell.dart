import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../core/theme.dart';
import '../providers/campus_provider.dart';
import 'alerts_deadlines_screen.dart';
import 'events_screen.dart';
import 'notices_screen.dart';
import 'assistant_profile_screen.dart';

class HomeShell extends StatefulWidget {
  const HomeShell({super.key});

  @override
  State<HomeShell> createState() => _HomeShellState();
}

class _HomeShellState extends State<HomeShell> {
  int _index = 0;

  static const _screens = [
    AlertsDeadlinesScreen(),
    EventsScreen(),
    NoticesScreen(),
    AssistantProfileScreen(),
  ];

  @override
  Widget build(BuildContext context) {
    final unread = context.watch<CampusProvider>().unreadNotificationCount;

    return Scaffold(
      body: IndexedStack(index: _index, children: _screens),
      bottomNavigationBar: NavigationBar(
        backgroundColor: CampusTheme.surface,
        indicatorColor: CampusTheme.emerald.withValues(alpha: 0.2),
        selectedIndex: _index,
        onDestinationSelected: (i) => setState(() => _index = i),
        destinations: [
          NavigationDestination(
            icon: Badge(
              isLabelVisible: unread > 0,
              backgroundColor: CampusTheme.rose,
              label: Text('$unread', style: const TextStyle(fontSize: 10, color: Colors.white)),
              child: const Icon(Icons.notifications_active_outlined),
            ),
            selectedIcon: Badge(
              isLabelVisible: unread > 0,
              backgroundColor: CampusTheme.rose,
              label: Text('$unread', style: const TextStyle(fontSize: 10, color: Colors.white)),
              child: const Icon(Icons.notifications_active, color: CampusTheme.emerald),
            ),
            label: 'Alerts',
          ),
          const NavigationDestination(
            icon: Icon(Icons.event_outlined),
            selectedIcon: Icon(Icons.event, color: CampusTheme.emerald),
            label: 'Events',
          ),
          const NavigationDestination(
            icon: Icon(Icons.campaign_outlined),
            selectedIcon: Icon(Icons.campaign, color: CampusTheme.emerald),
            label: 'Notices',
          ),
          const NavigationDestination(
            icon: Icon(Icons.auto_awesome_outlined),
            selectedIcon: Icon(Icons.auto_awesome, color: CampusTheme.emerald),
            label: 'AI & Profile',
          ),
        ],
      ),
    );
  }
}
