import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../core/theme.dart';
import '../models/models.dart';
import '../providers/campus_provider.dart';
import '../services/notification_service.dart';

class AlertsDeadlinesScreen extends StatefulWidget {
  const AlertsDeadlinesScreen({super.key});

  @override
  State<AlertsDeadlinesScreen> createState() => _AlertsDeadlinesScreenState();
}

class _AlertsDeadlinesScreenState extends State<AlertsDeadlinesScreen> {
  bool _unreadOnly = false;
  bool _runningAiReminders = false;

  Color _urgencyColor(String urgency) {
    switch (urgency.toLowerCase()) {
      case 'high':
      case 'urgent':
        return CampusTheme.rose;
      case 'medium':
        return CampusTheme.amber;
      default:
        return CampusTheme.emerald;
    }
  }

  Future<void> _sendTestNotification() async {
    await NotificationService.instance.showImmediateAlert(
      title: 'CampusPulse Deadline Alert',
      body: 'Reminder: Registration closes soon! Tap to review your upcoming deadlines.',
      isDeadline: true,
    );
    if (!mounted) return;
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Test deadline push alert triggered!')),
    );
  }

  Future<void> _runSmartReminders() async {
    setState(() => _runningAiReminders = true);
    try {
      await context.read<CampusProvider>().runSmartReminders();
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('AI Smart Reminders checked and updated.')),
      );
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Smart reminders: $e')),
      );
    } finally {
      if (mounted) setState(() => _runningAiReminders = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final provider = context.watch<CampusProvider>();
    final deadlines = provider.deadlines;
    final notifications = _unreadOnly
        ? provider.notifications.where((n) => n.unread).toList()
        : provider.notifications;

    return Scaffold(
      appBar: AppBar(
        title: const Text('Deadlines & Alerts'),
        actions: [
          IconButton(
            tooltip: 'Test Push Alert',
            onPressed: _sendTestNotification,
            icon: const Icon(Icons.notifications_active_outlined, color: CampusTheme.emerald),
          ),
          IconButton(
            tooltip: 'Mark all read',
            onPressed: provider.unreadNotificationCount > 0
                ? () => provider.markAllNotificationsRead()
                : null,
            icon: const Icon(Icons.done_all),
          ),
        ],
      ),
      body: RefreshIndicator(
        color: CampusTheme.emerald,
        onRefresh: () => provider.refreshData(),
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            // Alert Engine Status Card
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        const Row(
                          children: [
                            Icon(Icons.alarm_on, color: CampusTheme.emerald, size: 20),
                            SizedBox(width: 8),
                            Text(
                              'Deadline Alert Engine',
                              style: TextStyle(fontWeight: FontWeight.w700, fontSize: 15),
                            ),
                          ],
                        ),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                          decoration: BoxDecoration(
                            color: CampusTheme.emerald.withValues(alpha: 0.15),
                            borderRadius: BorderRadius.circular(20),
                          ),
                          child: Text(
                            '${provider.scheduledAlertCount} scheduled',
                            style: const TextStyle(
                              color: CampusTheme.emerald,
                              fontSize: 11,
                              fontWeight: FontWeight.w700,
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 10),
                    const Text(
                      'Automatically schedules local push alerts ahead of every registration and academic deadline.',
                      style: TextStyle(color: CampusTheme.textSecondary, fontSize: 12),
                    ),
                    const SizedBox(height: 12),
                    Wrap(
                      spacing: 8,
                      children: [
                        _leadChip(
                          '24h before',
                          provider.alert24h,
                          (v) => provider.updateAlertPreferences(a24h: v),
                        ),
                        _leadChip(
                          '1h before',
                          provider.alert1h,
                          (v) => provider.updateAlertPreferences(a1h: v),
                        ),
                        _leadChip(
                          '15m before',
                          provider.alert15m,
                          (v) => provider.updateAlertPreferences(a15m: v),
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),
                    Row(
                      children: [
                        Expanded(
                          child: OutlinedButton.icon(
                            onPressed: _sendTestNotification,
                            icon: const Icon(Icons.notifications, size: 16),
                            label: const Text('Test Alert'),
                          ),
                        ),
                        const SizedBox(width: 10),
                        Expanded(
                          child: OutlinedButton.icon(
                            onPressed: _runningAiReminders ? null : _runSmartReminders,
                            icon: _runningAiReminders
                                ? const SizedBox(
                                    width: 14,
                                    height: 14,
                                    child: CircularProgressIndicator(strokeWidth: 2),
                                  )
                                : const Icon(Icons.auto_awesome, size: 16),
                            label: const Text('AI Reminders'),
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ),

            const SizedBox(height: 20),
            const Text(
              'UPCOMING DEADLINES',
              style: TextStyle(
                color: CampusTheme.textSecondary,
                fontSize: 11,
                fontWeight: FontWeight.w700,
                letterSpacing: 1.0,
              ),
            ),
            const SizedBox(height: 10),

            if (deadlines.isEmpty)
              const Card(
                child: Padding(
                  padding: EdgeInsets.all(20),
                  child: Text(
                    'No active deadlines right now.',
                    style: TextStyle(color: CampusTheme.textSecondary, fontSize: 13),
                  ),
                ),
              )
            else
              ...deadlines.map((d) => _deadlineCard(d)),

            const SizedBox(height: 20),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  'NOTIFICATIONS (${provider.unreadNotificationCount} UNREAD)',
                  style: const TextStyle(
                    color: CampusTheme.textSecondary,
                    fontSize: 11,
                    fontWeight: FontWeight.w700,
                    letterSpacing: 1.0,
                  ),
                ),
                FilterChip(
                  label: const Text('Unread only', style: TextStyle(fontSize: 11)),
                  selected: _unreadOnly,
                  selectedColor: CampusTheme.emerald.withValues(alpha: 0.2),
                  onSelected: (v) => setState(() => _unreadOnly = v),
                ),
              ],
            ),
            const SizedBox(height: 8),

            if (notifications.isEmpty)
              const Card(
                child: Padding(
                  padding: EdgeInsets.all(20),
                  child: Text(
                    'You are all caught up!',
                    style: TextStyle(color: CampusTheme.textSecondary, fontSize: 13),
                  ),
                ),
              )
            else
              ...notifications.map((n) => _notificationCard(provider, n)),
          ],
        ),
      ),
    );
  }

  Widget _leadChip(String label, bool selected, ValueChanged<bool> onChanged) {
    return FilterChip(
      label: Text(label, style: const TextStyle(fontSize: 11)),
      selected: selected,
      selectedColor: CampusTheme.emerald.withValues(alpha: 0.22),
      checkmarkColor: CampusTheme.emerald,
      onSelected: onChanged,
    );
  }

  Widget _deadlineCard(DeadlineItem d) {
    final color = _urgencyColor(d.urgency);
    return Card(
      margin: const EdgeInsets.only(bottom: 10),
      child: ListTile(
        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
        leading: Container(
          width: 40,
          height: 40,
          decoration: BoxDecoration(
            color: color.withValues(alpha: 0.15),
            borderRadius: BorderRadius.circular(10),
          ),
          child: Icon(Icons.timer_outlined, color: color),
        ),
        title: Text(
          d.title,
          style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 14),
        ),
        subtitle: Padding(
          padding: const EdgeInsets.only(top: 4),
          child: Text(
            '${d.courseOrOrg} · Due ${d.dueDate}',
            style: const TextStyle(color: CampusTheme.textSecondary, fontSize: 12),
          ),
        ),
        trailing: Container(
          padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 4),
          decoration: BoxDecoration(
            color: color.withValues(alpha: 0.15),
            borderRadius: BorderRadius.circular(8),
          ),
          child: Text(
            d.urgency,
            style: TextStyle(color: color, fontSize: 11, fontWeight: FontWeight.w700),
          ),
        ),
      ),
    );
  }

  Widget _notificationCard(CampusProvider provider, AppNotification n) {
    return Card(
      margin: const EdgeInsets.only(bottom: 10),
      color: n.unread ? CampusTheme.surfaceElevated : CampusTheme.surface,
      child: ListTile(
        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
        leading: Icon(
          n.unread ? Icons.mark_email_unread : Icons.notifications_none,
          color: n.unread ? CampusTheme.emerald : CampusTheme.textSecondary,
        ),
        title: Text(
          n.title,
          style: TextStyle(
            fontWeight: n.unread ? FontWeight.w700 : FontWeight.w500,
            fontSize: 14,
          ),
        ),
        subtitle: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const SizedBox(height: 4),
            Text(
              n.message,
              style: const TextStyle(color: CampusTheme.textSecondary, fontSize: 12),
            ),
            const SizedBox(height: 4),
            Text(
              n.timestamp,
              style: const TextStyle(color: CampusTheme.textSecondary, fontSize: 10),
            ),
          ],
        ),
        trailing: n.unread
            ? TextButton(
                onPressed: () => provider.markNotificationRead(n.id),
                child: const Text('Read', style: TextStyle(color: CampusTheme.emerald)),
              )
            : null,
      ),
    );
  }
}
