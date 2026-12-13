import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../core/theme.dart';
import '../models/models.dart';
import '../providers/campus_provider.dart';

class EventsScreen extends StatefulWidget {
  const EventsScreen({super.key});

  @override
  State<EventsScreen> createState() => _EventsScreenState();
}

class _EventsScreenState extends State<EventsScreen> {
  String _search = '';
  String _selectedCategory = 'All';

  @override
  Widget build(BuildContext context) {
    final provider = context.watch<CampusProvider>();
    final categories = ['All', ...provider.categories];

    final filtered = provider.events.where((e) {
      final matchesCat = _selectedCategory == 'All' ||
          e.category.toLowerCase() == _selectedCategory.toLowerCase();
      final q = _search.trim().toLowerCase();
      final matchesQ = q.isEmpty ||
          e.title.toLowerCase().contains(q) ||
          e.organizer.toLowerCase().contains(q) ||
          e.location.toLowerCase().contains(q);
      return matchesCat && matchesQ;
    }).toList();

    return Scaffold(
      appBar: AppBar(title: const Text('Campus Events')),
      body: RefreshIndicator(
        color: CampusTheme.emerald,
        onRefresh: () => provider.refreshData(),
        child: Column(
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(16, 8, 16, 10),
              child: TextField(
                onChanged: (v) => setState(() => _search = v),
                decoration: const InputDecoration(
                  hintText: 'Search clubs, venues, workshops...',
                  prefixIcon: Icon(Icons.search, color: CampusTheme.textSecondary),
                ),
              ),
            ),
            SizedBox(
              height: 40,
              child: ListView.separated(
                padding: const EdgeInsets.symmetric(horizontal: 16),
                scrollDirection: Axis.horizontal,
                itemCount: categories.length,
                separatorBuilder: (_, __) => const SizedBox(width: 8),
                itemBuilder: (_, i) {
                  final cat = categories[i];
                  final active = cat == _selectedCategory;
                  return ChoiceChip(
                    label: Text(cat, style: const TextStyle(fontSize: 12)),
                    selected: active,
                    selectedColor: CampusTheme.emerald,
                    labelStyle: TextStyle(
                      color: active ? Colors.black : CampusTheme.textPrimary,
                      fontWeight: FontWeight.w600,
                    ),
                    onSelected: (_) => setState(() => _selectedCategory = cat),
                  );
                },
              ),
            ),
            const SizedBox(height: 10),
            Expanded(
              child: filtered.isEmpty
                  ? const Center(
                      child: Text(
                        'No events match your filter.',
                        style: TextStyle(color: CampusTheme.textSecondary),
                      ),
                    )
                  : ListView.builder(
                      padding: const EdgeInsets.all(16),
                      itemCount: filtered.length,
                      itemBuilder: (_, i) => _eventCard(context, provider, filtered[i]),
                    ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _eventCard(BuildContext context, CampusProvider provider, CampusEvent ev) {
    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      child: InkWell(
        borderRadius: BorderRadius.circular(16),
        onTap: () => _showDetails(context, provider, ev),
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                    decoration: BoxDecoration(
                      color: CampusTheme.emerald.withValues(alpha: 0.15),
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: Text(
                      ev.category,
                      style: const TextStyle(
                        color: CampusTheme.emerald,
                        fontSize: 11,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                  ),
                  IconButton(
                    icon: Icon(
                      ev.saved ? Icons.bookmark : Icons.bookmark_border,
                      color: ev.saved ? CampusTheme.emerald : CampusTheme.textSecondary,
                    ),
                    onPressed: () => provider.toggleEventSave(ev),
                  ),
                ],
              ),
              Text(
                ev.title,
                style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
              ),
              const SizedBox(height: 6),
              Text(
                '${ev.date} · ${ev.time} · ${ev.location}',
                style: const TextStyle(color: CampusTheme.textSecondary, fontSize: 12),
              ),
              const SizedBox(height: 12),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    'Deadline: ${ev.registrationDeadline.isEmpty ? 'Open' : ev.registrationDeadline}',
                    style: const TextStyle(color: CampusTheme.amber, fontSize: 12),
                  ),
                  ElevatedButton(
                    style: ElevatedButton.styleFrom(
                      backgroundColor:
                          ev.registered ? CampusTheme.surfaceElevated : CampusTheme.emerald,
                      foregroundColor: ev.registered ? CampusTheme.textPrimary : Colors.black,
                      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                    ),
                    onPressed: () => provider.toggleEventRegistration(ev),
                    child: Text(ev.registered ? 'Registered ✓' : 'Register'),
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }

  void _showDetails(BuildContext context, CampusProvider provider, CampusEvent ev) {
    showModalBottomSheet(
      context: context,
      backgroundColor: CampusTheme.surface,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
      ),
      builder: (_) => Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(ev.title, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700)),
            const SizedBox(height: 6),
            Text(
              'Organized by ${ev.organizer} · ${ev.fee}',
              style: const TextStyle(color: CampusTheme.emerald, fontSize: 12),
            ),
            const SizedBox(height: 12),
            Text(
              ev.description,
              style: const TextStyle(color: CampusTheme.textSecondary, fontSize: 13),
            ),
            const SizedBox(height: 14),
            Text(
              'Venue: ${ev.location}\nSchedule: ${ev.date} at ${ev.time}\nCapacity: ${ev.registeredCount}/${ev.capacity}',
              style: const TextStyle(fontSize: 12, height: 1.5),
            ),
            const SizedBox(height: 18),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                onPressed: () {
                  Navigator.pop(context);
                  provider.toggleEventRegistration(ev);
                },
                child: Text(ev.registered ? 'Cancel Registration' : 'Register Now'),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
