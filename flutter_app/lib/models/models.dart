class UserProfile {
  final String id;
  final String name;
  final String email;
  final String studentId;
  final String department;
  final String year;
  final String role;
  final List<String> interests;
  final bool emailNotifications;
  final bool pushDeadlines;

  UserProfile({
    required this.id,
    required this.name,
    required this.email,
    required this.studentId,
    required this.department,
    required this.year,
    required this.role,
    required this.interests,
    required this.emailNotifications,
    required this.pushDeadlines,
  });

  factory UserProfile.fromJson(Map<String, dynamic> json) {
    return UserProfile(
      id: (json['id'] ?? '').toString(),
      name: (json['name'] ?? 'KIIT Student').toString(),
      email: (json['email'] ?? '').toString(),
      studentId: (json['studentId'] ?? '').toString(),
      department: (json['department'] ?? 'KIIT University').toString(),
      year: (json['year'] ?? '').toString(),
      role: (json['role'] ?? 'student').toString(),
      interests: (json['interests'] as List<dynamic>? ?? const [])
          .map((e) => e.toString())
          .toList(),
      emailNotifications: json['emailNotifications'] as bool? ?? true,
      pushDeadlines: json['pushDeadlines'] as bool? ?? true,
    );
  }
}

class CampusEvent {
  final String id;
  final String title;
  final String description;
  final String category;
  final String date;
  final String time;
  final String location;
  final String organizer;
  final String fee;
  final String registrationDeadline;
  final String eventStatus;
  final int registeredCount;
  final int capacity;
  final bool registered;
  final bool saved;
  final String? image;

  CampusEvent({
    required this.id,
    required this.title,
    required this.description,
    required this.category,
    required this.date,
    required this.time,
    required this.location,
    required this.organizer,
    required this.fee,
    required this.registrationDeadline,
    required this.eventStatus,
    required this.registeredCount,
    required this.capacity,
    required this.registered,
    required this.saved,
    this.image,
  });

  factory CampusEvent.fromJson(Map<String, dynamic> json) {
    return CampusEvent(
      id: (json['id'] ?? '').toString(),
      title: (json['title'] ?? '').toString(),
      description: (json['description'] ?? '').toString(),
      category: (json['category'] ?? 'General').toString(),
      date: (json['date'] ?? '').toString(),
      time: (json['time'] ?? '').toString(),
      location: (json['location'] ?? 'KIIT Campus').toString(),
      organizer: (json['organizer'] ?? 'KIIT').toString(),
      fee: (json['fee'] ?? 'Free').toString(),
      registrationDeadline: (json['registrationDeadline'] ?? '').toString(),
      eventStatus: (json['eventStatus'] ?? 'PUBLISHED').toString(),
      registeredCount: (json['registeredCount'] as num?)?.toInt() ?? 0,
      capacity: (json['capacity'] as num?)?.toInt() ?? 100,
      registered: json['registered'] as bool? ?? false,
      saved: json['saved'] as bool? ?? false,
      image: json['image']?.toString(),
    );
  }
}

class CampusNotice {
  final String id;
  final String title;
  final String body;
  final String department;
  final String priority;
  final String date;

  CampusNotice({
    required this.id,
    required this.title,
    required this.body,
    required this.department,
    required this.priority,
    required this.date,
  });

  factory CampusNotice.fromJson(Map<String, dynamic> json) {
    return CampusNotice(
      id: (json['id'] ?? '').toString(),
      title: (json['title'] ?? '').toString(),
      body: (json['body'] ?? json['content'] ?? '').toString(),
      department: (json['department'] ?? json['author'] ?? 'Administration').toString(),
      priority: (json['priority'] ?? 'Normal').toString(),
      date: (json['date'] ?? json['createdAt'] ?? '').toString(),
    );
  }
}

class DeadlineItem {
  final String id;
  final String title;
  final String courseOrOrg;
  final String dueDate;
  final String timeLeft;
  final String urgency;
  final String type;

  DeadlineItem({
    required this.id,
    required this.title,
    required this.courseOrOrg,
    required this.dueDate,
    required this.timeLeft,
    required this.urgency,
    required this.type,
  });

  factory DeadlineItem.fromJson(Map<String, dynamic> json) {
    return DeadlineItem(
      id: (json['id'] ?? '').toString(),
      title: (json['title'] ?? '').toString(),
      courseOrOrg: (json['courseOrOrg'] ?? '').toString(),
      dueDate: (json['dueDate'] ?? '').toString(),
      timeLeft: (json['timeLeft'] ?? '').toString(),
      urgency: (json['urgency'] ?? 'Medium').toString(),
      type: (json['type'] ?? 'Registration').toString(),
    );
  }

  /// Parses common date strings (ISO-8601 or "Dec 20, 2026") into a DateTime if possible.
  DateTime? parseDueDateTime() {
    final direct = DateTime.tryParse(dueDate);
    if (direct != null) return direct;

    // Fallback: parse "Month Day, Year" e.g. "Dec 20, 2026"
    final months = {
      'jan': 1, 'feb': 2, 'mar': 3, 'apr': 4, 'may': 5, 'jun': 6,
      'jul': 7, 'aug': 8, 'sep': 9, 'oct': 10, 'nov': 11, 'dec': 12,
    };
    final match = RegExp(r'([A-Za-z]+)\s+(\d{1,2}),?\s*(\d{4})?').firstMatch(dueDate);
    if (match != null) {
      final mStr = match.group(1)!.toLowerCase().substring(0, 3);
      final month = months[mStr];
      final day = int.tryParse(match.group(2) ?? '');
      final year = int.tryParse(match.group(3) ?? '') ?? DateTime.now().year;
      if (month != null && day != null) {
        return DateTime(year, month, day, 23, 59);
      }
    }
    return null;
  }
}

class AppNotification {
  final String id;
  final String title;
  final String message;
  final String type;
  final bool unread;
  final String timestamp;

  AppNotification({
    required this.id,
    required this.title,
    required this.message,
    required this.type,
    required this.unread,
    required this.timestamp,
  });

  factory AppNotification.fromJson(Map<String, dynamic> json) {
    return AppNotification(
      id: (json['id'] ?? '').toString(),
      title: (json['title'] ?? '').toString(),
      message: (json['message'] ?? '').toString(),
      type: (json['type'] ?? 'info').toString(),
      unread: json['unread'] as bool? ?? false,
      timestamp: (json['timestamp'] ?? json['createdAt'] ?? 'Just now').toString(),
    );
  }
}

class TimelineItem {
  final String id;
  final String title;
  final String date;
  final String status;

  TimelineItem({
    required this.id,
    required this.title,
    required this.date,
    required this.status,
  });

  factory TimelineItem.fromJson(Map<String, dynamic> json) {
    return TimelineItem(
      id: (json['id'] ?? '').toString(),
      title: (json['title'] ?? '').toString(),
      date: (json['date'] ?? '').toString(),
      status: (json['status'] ?? '').toString(),
    );
  }
}

class BootstrapData {
  final List<CampusEvent> events;
  final List<String> categories;
  final List<CampusNotice> notices;
  final List<DeadlineItem> deadlines;
  final List<TimelineItem> timeline;
  final List<AppNotification> notifications;
  final UserProfile? user;
  final bool isAdmin;
  final bool geminiConfigured;

  BootstrapData({
    required this.events,
    required this.categories,
    required this.notices,
    required this.deadlines,
    required this.timeline,
    required this.notifications,
    required this.user,
    required this.isAdmin,
    required this.geminiConfigured,
  });

  factory BootstrapData.fromJson(Map<String, dynamic> json) {
    return BootstrapData(
      events: (json['events'] as List<dynamic>? ?? const [])
          .map((e) => CampusEvent.fromJson(e as Map<String, dynamic>))
          .toList(),
      categories: (json['categories'] as List<dynamic>? ?? const [])
          .map((e) => e is Map ? (e['name'] ?? e['id'] ?? '').toString() : e.toString())
          .where((s) => s.isNotEmpty)
          .toList(),
      notices: (json['notices'] as List<dynamic>? ?? const [])
          .map((e) => CampusNotice.fromJson(e as Map<String, dynamic>))
          .toList(),
      deadlines: (json['deadlines'] as List<dynamic>? ?? const [])
          .map((e) => DeadlineItem.fromJson(e as Map<String, dynamic>))
          .toList(),
      timeline: (json['timeline'] as List<dynamic>? ?? const [])
          .map((e) => TimelineItem.fromJson(e as Map<String, dynamic>))
          .toList(),
      notifications: (json['notifications'] as List<dynamic>? ?? const [])
          .map((e) => AppNotification.fromJson(e as Map<String, dynamic>))
          .toList(),
      user: json['user'] != null
          ? UserProfile.fromJson(json['user'] as Map<String, dynamic>)
          : null,
      isAdmin: json['isAdmin'] as bool? ?? false,
      geminiConfigured: json['geminiConfigured'] as bool? ?? false,
    );
  }
}
