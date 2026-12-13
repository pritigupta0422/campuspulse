import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../core/theme.dart';
import '../providers/campus_provider.dart';

class NoticesScreen extends StatelessWidget {
  const NoticesScreen({super.key});

  Color _priorityColor(String priority) {
    switch (priority.toLowerCase()) {
      case 'urgent':
      case 'high':
        return CampusTheme.rose;
      case 'medium':
        return CampusTheme.amber;
      default:
        return CampusTheme.teal;
    }
  }

  @override
  Widget build(BuildContext context) {
    final provider = context.watch<CampusProvider>();

    return Scaffold(
      appBar: AppBar(title: const Text('Campus Notice Board')),
      body: RefreshIndicator(
        color: CampusTheme.emerald,
        onRefresh: () => provider.refreshData(),
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            const Text(
              'OFFICIAL ANNOUNCEMENTS',
              style: TextStyle(
                color: CampusTheme.textSecondary,
                fontSize: 11,
                fontWeight: FontWeight.w700,
                letterSpacing: 1.0,
              ),
            ),
            const SizedBox(height: 10),
            if (provider.notices.isEmpty)
              const Card(
                child: Padding(
                  padding: EdgeInsets.all(20),
                  child: Text(
                    'No campus notices published yet.',
                    style: TextStyle(color: CampusTheme.textSecondary),
                  ),
                ),
              )
            else
              ...provider.notices.map((n) {
                final color = _priorityColor(n.priority);
                return Card(
                  margin: const EdgeInsets.only(bottom: 12),
                  child: ExpansionTile(
                    tilePadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
                    childrenPadding: const EdgeInsets.fromLTRB(16, 0, 16, 16),
                    leading: Container(
                      width: 10,
                      height: 10,
                      decoration: BoxDecoration(color: color, shape: BoxShape.circle),
                    ),
                    title: Text(
                      n.title,
                      style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14),
                    ),
                    subtitle: Text(
                      '${n.department} · ${n.date}',
                      style: const TextStyle(color: CampusTheme.textSecondary, fontSize: 11),
                    ),
                    children: [
                      Align(
                        alignment: Alignment.centerLeft,
                        child: Text(
                          n.body,
                          style: const TextStyle(
                            color: CampusTheme.textSecondary,
                            fontSize: 13,
                            height: 1.5,
                          ),
                        ),
                      ),
                    ],
                  ),
                );
              }),
            const SizedBox(height: 20),
            const Text(
              'YOUR ACTIVITY TIMELINE',
              style: TextStyle(
                color: CampusTheme.textSecondary,
                fontSize: 11,
                fontWeight: FontWeight.w700,
                letterSpacing: 1.0,
              ),
            ),
            const SizedBox(height: 10),
            if (provider.timeline.isEmpty)
              const Card(
                child: Padding(
                  padding: EdgeInsets.all(20),
                  child: Text(
                    'Register for events to build your timeline.',
                    style: TextStyle(color: CampusTheme.textSecondary, fontSize: 13),
                  ),
                ),
              )
            else
              ...provider.timeline.map(
                (t) => Card(
                  margin: const EdgeInsets.only(bottom: 8),
                  child: ListTile(
                    leading: const Icon(Icons.timeline, color: CampusTheme.emerald),
                    title: Text(t.title, style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600)),
                    subtitle: Text('${t.date} · ${t.status}',
                        style: const TextStyle(color: CampusTheme.textSecondary, fontSize: 11)),
                  ),
                ),
              ),
          ],
        ),
      ),
    );
  }
}
