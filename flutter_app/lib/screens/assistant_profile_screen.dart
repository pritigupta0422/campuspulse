import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../core/theme.dart';
import '../providers/campus_provider.dart';

class AssistantProfileScreen extends StatefulWidget {
  const AssistantProfileScreen({super.key});

  @override
  State<AssistantProfileScreen> createState() => _AssistantProfileScreenState();
}

class _AssistantProfileScreenState extends State<AssistantProfileScreen> {
  final _questionCtrl = TextEditingController();
  final List<({bool isUser, String text})> _chat = [
    (
      isUser: false,
      text: 'Hi! Ask me about your upcoming KIIT deadlines, events, or campus notices.'
    ),
  ];
  bool _asking = false;

  @override
  void dispose() {
    _questionCtrl.dispose();
    super.dispose();
  }

  Future<void> _sendQuestion() async {
    final q = _questionCtrl.text.trim();
    if (q.isEmpty || _asking) return;

    setState(() {
      _chat.add((isUser: true, text: q));
      _questionCtrl.clear();
      _asking = true;
    });

    try {
      final reply = await context.read<CampusProvider>().askAssistant(q);
      setState(() => _chat.add((isUser: false, text: reply)));
    } catch (e) {
      setState(() => _chat.add((isUser: false, text: 'Assistant unavailable: $e')));
    } finally {
      if (mounted) setState(() => _asking = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final provider = context.watch<CampusProvider>();
    final user = provider.user;

    return Scaffold(
      appBar: AppBar(
        title: const Text('AI Assistant & Profile'),
        actions: [
          IconButton(
            tooltip: 'Sign Out',
            onPressed: () => provider.logout(),
            icon: const Icon(Icons.logout, color: CampusTheme.rose),
          ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          // Profile Summary
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    user?.name ?? 'KIIT Student',
                    style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w700),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    '${user?.email ?? ''} · ${user?.studentId ?? ''}',
                    style: const TextStyle(color: CampusTheme.textSecondary, fontSize: 12),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    '${user?.department ?? ''} · ${user?.year ?? ''}',
                    style: const TextStyle(color: CampusTheme.emerald, fontSize: 12),
                  ),
                  const Divider(height: 24, color: CampusTheme.border),
                  SwitchListTile(
                    contentPadding: EdgeInsets.zero,
                    title: const Text('Push Deadline Alerts', style: TextStyle(fontSize: 14)),
                    subtitle: const Text('Schedule local reminders before deadlines',
                        style: TextStyle(fontSize: 11, color: CampusTheme.textSecondary)),
                    activeColor: CampusTheme.emerald,
                    value: user?.pushDeadlines ?? true,
                    onChanged: (v) => provider.updateAlertPreferences(pushDeadlines: v),
                  ),
                  SwitchListTile(
                    contentPadding: EdgeInsets.zero,
                    title: const Text('Email Notifications', style: TextStyle(fontSize: 14)),
                    activeColor: CampusTheme.emerald,
                    value: user?.emailNotifications ?? true,
                    onChanged: (v) => provider.updateAlertPreferences(emailNotifications: v),
                  ),
                ],
              ),
            ),
          ),

          const SizedBox(height: 18),
          const Text(
            'CAMPUS AI ASSISTANT',
            style: TextStyle(
              color: CampusTheme.textSecondary,
              fontSize: 11,
              fontWeight: FontWeight.w700,
              letterSpacing: 1.0,
            ),
          ),
          const SizedBox(height: 10),

          Card(
            child: Padding(
              padding: const EdgeInsets.all(14),
              child: Column(
                children: [
                  ..._chat.map(
                    (m) => Align(
                      alignment: m.isUser ? Alignment.centerRight : Alignment.centerLeft,
                      child: Container(
                        margin: const EdgeInsets.only(bottom: 8),
                        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                        decoration: BoxDecoration(
                          color: m.isUser
                              ? CampusTheme.emerald
                              : CampusTheme.surfaceElevated,
                          borderRadius: BorderRadius.circular(12),
                        ),
                        child: Text(
                          m.text,
                          style: TextStyle(
                            color: m.isUser ? Colors.black : CampusTheme.textPrimary,
                            fontSize: 13,
                          ),
                        ),
                      ),
                    ),
                  ),
                  const SizedBox(height: 8),
                  Row(
                    children: [
                      Expanded(
                        child: TextField(
                          controller: _questionCtrl,
                          onSubmitted: (_) => _sendQuestion(),
                          decoration: const InputDecoration(
                            hintText: 'Ask about deadlines or events...',
                            isDense: true,
                          ),
                        ),
                      ),
                      const SizedBox(width: 8),
                      IconButton(
                        onPressed: _asking ? null : _sendQuestion,
                        icon: _asking
                            ? const SizedBox(
                                width: 18,
                                height: 18,
                                child: CircularProgressIndicator(strokeWidth: 2),
                              )
                            : const Icon(Icons.send, color: CampusTheme.emerald),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}
