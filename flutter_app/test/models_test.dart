import 'package:flutter_test/flutter_test.dart';
import 'package:campuspulse_mobile/models/models.dart';

void main() {
  group('CampusPulse Mobile Models', () {
    test('parses BootstrapData with events, deadlines, notices, and notifications', () {
      final json = {
        'events': [
          {
            'id': 'ev-1',
            'title': 'KIIT Robotics Hackathon',
            'description': '24-hour hardware & AI buildathon',
            'category': 'Technology',
            'date': 'Dec 20, 2026',
            'time': '09:00 AM',
            'location': 'Campus 15 Auditorium',
            'organizer': 'KIIT Robotics Society',
            'fee': 'Free',
            'registrationDeadline': 'Dec 18, 2026',
            'eventStatus': 'PUBLISHED',
            'registeredCount': 42,
            'capacity': 100,
            'registered': true,
            'saved': false,
          }
        ],
        'categories': ['Technology', 'Cultural'],
        'notices': [
          {
            'id': 'not-1',
            'title': 'End-Sem Exam Schedule',
            'body': 'Theory exams begin Dec 22.',
            'department': 'Controller of Examinations',
            'priority': 'Urgent',
            'date': 'Dec 13, 2026',
          }
        ],
        'deadlines': [
          {
            'id': 'dl-ev-1',
            'title': 'KIIT Robotics Hackathon Registration',
            'courseOrOrg': 'KIIT Robotics Society',
            'dueDate': 'Dec 18, 2026',
            'timeLeft': 'Dec 20, 2026',
            'urgency': 'High',
            'type': 'Registration',
          }
        ],
        'timeline': [],
        'notifications': [
          {
            'id': 'n-1',
            'title': 'Deadline Tomorrow',
            'message': 'Register before Dec 18.',
            'type': 'reminder',
            'unread': true,
            'timestamp': 'Just now',
          }
        ],
        'isAdmin': false,
        'geminiConfigured': false,
      };

      final data = BootstrapData.fromJson(json);
      expect(data.events.length, 1);
      expect(data.events.first.registered, true);
      expect(data.deadlines.first.urgency, 'High');
      expect(data.notifications.first.unread, true);
      expect(data.notices.first.priority, 'Urgent');
    });

    test('DeadlineItem.parseDueDateTime parses ISO and Month-Day-Year formats', () {
      final isoItem = DeadlineItem(
        id: '1',
        title: 'ISO Deadline',
        courseOrOrg: 'KIIT',
        dueDate: '2026-12-20T18:00:00Z',
        timeLeft: '',
        urgency: 'High',
        type: 'Registration',
      );
      expect(isoItem.parseDueDateTime()?.year, 2026);
      expect(isoItem.parseDueDateTime()?.month, 12);
      expect(isoItem.parseDueDateTime()?.day, 20);

      final textItem = DeadlineItem(
        id: '2',
        title: 'Text Deadline',
        courseOrOrg: 'KIIT',
        dueDate: 'Dec 18, 2026',
        timeLeft: '',
        urgency: 'Medium',
        type: 'Registration',
      );
      final parsed = textItem.parseDueDateTime();
      expect(parsed, isNotNull);
      expect(parsed!.month, 12);
      expect(parsed.day, 18);
      expect(parsed.year, 2026);
    });
  });
}
