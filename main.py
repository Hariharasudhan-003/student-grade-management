"""Student Grade & Record Management System (Mini Project).

A clean OOP-driven Python CLI application to register students, manage subject
marks, compute GPA and letter grades, evaluate distinction badges, and persist
all records in a local JSON file.
"""

from __future__ import annotations

import json
from dataclasses import dataclass, field
from datetime import datetime
from pathlib import Path
from typing import Dict, List, Optional


DATA_FILE = Path(__file__).resolve().parent / "students.json"


def calculate_grade(average: float) -> str:
    """Return letter grade for a percentage score (0-100)."""
    if average >= 90:
        return "O"
    if average >= 80:
        return "A+"
    if average >= 70:
        return "A"
    if average >= 60:
        return "B+"
    if average >= 50:
        return "B"
    if average >= 40:
        return "C"
    return "F"


def score_to_grade_point(score: float) -> float:
    """Convert a subject score (0-100) to a 10-point grade point."""
    if score >= 90:
        return 10.0
    if score >= 80:
        return 9.0
    if score >= 70:
        return 8.0
    if score >= 60:
        return 7.0
    if score >= 50:
        return 6.0
    if score >= 40:
        return 5.0
    return 0.0


@dataclass
class Student:
    """Represents a single student record and academic calculations."""

    student_id: str
    name: str
    department: str
    marks: Dict[str, float] = field(default_factory=dict)
    created_at: str = field(
        default_factory=lambda: datetime.now().strftime("%Y-%m-%d %H:%M")
    )

    @property
    def total(self) -> float:
        return round(sum(self.marks.values()), 2)

    @property
    def average(self) -> float:
        if not self.marks:
            return 0.0
        return round(sum(self.marks.values()) / len(self.marks), 2)

    @property
    def gpa(self) -> float:
        if not self.marks:
            return 0.0
        points = [score_to_grade_point(score) for score in self.marks.values()]
        return round(sum(points) / len(points), 2)

    @property
    def grade(self) -> str:
        if not self.marks:
            return "N/A"
        if any(score < 40 for score in self.marks.values()):
            return "F"
        return calculate_grade(self.average)

    @property
    def badge(self) -> str:
        if not self.marks:
            return "Pending"
        if any(score < 40 for score in self.marks.values()):
            return "Needs Improvement"
        if self.average >= 75:
            return "First Class with Distinction"
        if self.average >= 60:
            return "First Class"
        if self.average >= 50:
            return "Second Class"
        return "Pass"

    def to_dict(self) -> dict:
        return {
            "student_id": self.student_id,
            "name": self.name,
            "department": self.department,
            "marks": self.marks,
            "created_at": self.created_at,
        }

    @classmethod
    def from_dict(cls, data: dict) -> "Student":
        return cls(
            student_id=str(data["student_id"]),
            name=str(data["name"]),
            department=str(data.get("department", "General")),
            marks={k: float(v) for k, v in data.get("marks", {}).items()},
            created_at=str(
                data.get("created_at", datetime.now().strftime("%Y-%m-%d %H:%M"))
            ),
        )


class StudentRecordManager:
    """Manages CRUD operations and JSON persistence for student records."""

    def __init__(self, storage_path: Path = DATA_FILE) -> None:
        self.storage_path = storage_path
        self.students: Dict[str, Student] = {}
        self.load()

    def load(self) -> None:
        if not self.storage_path.exists():
            self.students = {}
            return
        try:
            raw = json.loads(self.storage_path.read_text(encoding="utf-8"))
        except (json.JSONDecodeError, OSError):
            print(f"[Warning] Could not read {self.storage_path.name}. Starting fresh.")
            self.students = {}
            return

        if not isinstance(raw, list):
            self.students = {}
            return

        loaded: Dict[str, Student] = {}
        for item in raw:
            if isinstance(item, dict) and "student_id" in item and "name" in item:
                student = Student.from_dict(item)
                loaded[student.student_id.upper()] = student
        self.students = loaded

    def save(self) -> None:
        records = [s.to_dict() for s in self.students.values()]
        self.storage_path.parent.mkdir(parents=True, exist_ok=True)
        temp_file = self.storage_path.with_suffix(".tmp")
        temp_file.write_text(json.dumps(records, indent=2), encoding="utf-8")
        temp_file.replace(self.storage_path)

    def add_student(self, student: Student) -> None:
        key = student.student_id.upper()
        if key in self.students:
            raise ValueError(f"Student ID '{student.student_id}' already exists.")
        self.students[key] = student
        self.save()

    def get_student(self, student_id: str) -> Optional[Student]:
        return self.students.get(student_id.strip().upper())

    def search_students(self, query: str) -> List[Student]:
        q = query.strip().lower()
        return [
            s
            for s in self.students.values()
            if q in s.student_id.lower()
            or q in s.name.lower()
            or q in s.department.lower()
        ]

    def update_student(
        self,
        student_id: str,
        name: Optional[str] = None,
        department: Optional[str] = None,
        marks: Optional[Dict[str, float]] = None,
    ) -> Student:
        student = self.get_student(student_id)
        if not student:
            raise KeyError(f"Student ID '{student_id}' not found.")
        if name:
            student.name = name
        if department:
            student.department = department
        if marks is not None:
            student.marks = marks
        self.save()
        return student

    def delete_student(self, student_id: str) -> Student:
        key = student_id.strip().upper()
        if key not in self.students:
            raise KeyError(f"Student ID '{student_id}' not found.")
        removed = self.students.pop(key)
        self.save()
        return removed

    def list_students(self) -> List[Student]:
        return sorted(self.students.values(), key=lambda s: s.student_id.upper())

    def get_summary(self) -> dict:
        records = self.list_students()
        if not records:
            return {"count": 0}
        graded = [s for s in records if s.marks]
        class_avg = (
            round(sum(s.average for s in graded) / len(graded), 2) if graded else 0.0
        )
        class_gpa = (
            round(sum(s.gpa for s in graded) / len(graded), 2) if graded else 0.0
        )
        topper = max(graded, key=lambda s: (s.gpa, s.average)) if graded else None
        distinction_count = sum(
            1 for s in graded if s.badge == "First Class with Distinction"
        )
        pass_count = sum(1 for s in graded if s.grade != "F")
        return {
            "count": len(records),
            "graded_count": len(graded),
            "class_avg": class_avg,
            "class_gpa": class_gpa,
            "topper": topper,
            "distinction_count": distinction_count,
            "pass_count": pass_count,
            "fail_count": len(graded) - pass_count,
        }


# ---------- CLI Helpers ----------


def prompt_non_empty(message: str) -> str:
    while True:
        value = input(message).strip()
        if value:
            return value
        print("  Input cannot be empty. Please try again.")


def prompt_float_in_range(message: str, low: float = 0.0, high: float = 100.0) -> float:
    while True:
        raw = input(message).strip()
        try:
            value = float(raw)
        except ValueError:
            print("  Please enter a valid number.")
            continue
        if low <= value <= high:
            return round(value, 2)
        print(f"  Value must be between {low} and {high}.")


def prompt_subject_marks() -> Dict[str, float]:
    marks: Dict[str, float] = {}
    while True:
        raw_count = input("Number of subjects (1-10): ").strip()
        if raw_count.isdigit() and 1 <= int(raw_count) <= 10:
            count = int(raw_count)
            break
        print("  Please enter a whole number between 1 and 10.")

    for idx in range(1, count + 1):
        subject = prompt_non_empty(f"  Subject {idx} name: ")
        score = prompt_float_in_range(f"  Marks for {subject} (0-100): ", 0, 100)
        marks[subject] = score
    return marks


def print_student_detail(student: Student) -> None:
    print("\n" + "=" * 56)
    print(f"Student ID : {student.student_id}")
    print(f"Name       : {student.name}")
    print(f"Department : {student.department}")
    print(f"Added On   : {student.created_at}")
    print("-" * 56)
    if student.marks:
        print("Subjects & Marks:")
        for subject, score in student.marks.items():
            gp = score_to_grade_point(score)
            print(f"  - {subject:<22} {score:>6.2f} / 100  (GP: {gp:.1f})")
        print("-" * 56)
        print(f"Total      : {student.total:.2f} / {len(student.marks) * 100}")
        print(f"Average    : {student.average:.2f}%")
        print(f"GPA        : {student.gpa:.2f} / 10.0")
        print(f"Grade      : {student.grade}")
        print(f"Status     : {student.badge}")
    else:
        print("No marks recorded yet.")
    print("=" * 56)


def print_students_table(students: List[Student]) -> None:
    if not students:
        print("\nNo student records found.")
        return

    print("\n" + "-" * 96)
    print(
        f"{'ID':<10} {'Name':<20} {'Department':<14} {'Avg %':>7} "
        f"{'GPA':>6} {'Grade':>6}  {'Badge'}"
    )
    print("-" * 96)
    for s in students:
        name = (s.name[:17] + "...") if len(s.name) > 20 else s.name
        dept = (s.department[:11] + "...") if len(s.department) > 14 else s.department
        print(
            f"{s.student_id:<10} {name:<20} {dept:<14} {s.average:>7.2f} "
            f"{s.gpa:>6.2f} {s.grade:>6}  {s.badge}"
        )
    print("-" * 96)
    print(f"Total Records: {len(students)}")


def handle_add(manager: StudentRecordManager) -> None:
    print("\n--- Add / Register Student ---")
    student_id = prompt_non_empty("Student ID (e.g. CS101): ").upper()
    if manager.get_student(student_id):
        print(f"Error: Student ID '{student_id}' already exists.")
        return
    name = prompt_non_empty("Full Name: ")
    department = prompt_non_empty("Department (e.g. MCA / B.Sc CS): ")
    marks = prompt_subject_marks()
    student = Student(
        student_id=student_id, name=name, department=department, marks=marks
    )
    manager.add_student(student)
    print(f"\nStudent '{name}' ({student_id}) saved successfully!")
    print_student_detail(student)


def handle_search(manager: StudentRecordManager) -> None:
    print("\n--- Search Student ---")
    query = prompt_non_empty("Enter Student ID, Name, or Department: ")
    matches = manager.search_students(query)
    if not matches:
        print(f"No matching student found for '{query}'.")
        return
    if len(matches) == 1:
        print_student_detail(matches[0])
    else:
        print_students_table(matches)


def handle_update(manager: StudentRecordManager) -> None:
    print("\n--- Update Student Record ---")
    student_id = prompt_non_empty("Enter Student ID to update: ")
    student = manager.get_student(student_id)
    if not student:
        print(f"Student ID '{student_id}' not found.")
        return

    print_student_detail(student)
    print("Leave blank to keep the existing value.")
    new_name = input(f"New Name [{student.name}]: ").strip() or None
    new_dept = input(f"New Department [{student.department}]: ").strip() or None
    update_marks = input("Update subject marks? (y/n): ").strip().lower()
    new_marks = None
    if update_marks == "y":
        new_marks = prompt_subject_marks()

    updated = manager.update_student(
        student_id, name=new_name, department=new_dept, marks=new_marks
    )
    print("\nRecord updated successfully!")
    print_student_detail(updated)


def handle_delete(manager: StudentRecordManager) -> None:
    print("\n--- Delete Student Record ---")
    student_id = prompt_non_empty("Enter Student ID to delete: ")
    student = manager.get_student(student_id)
    if not student:
        print(f"Student ID '{student_id}' not found.")
        return
    confirm = (
        input(f"Delete '{student.name}' ({student.student_id})? (y/n): ")
        .strip()
        .lower()
    )
    if confirm != "y":
        print("Delete cancelled.")
        return
    removed = manager.delete_student(student_id)
    print(f"Deleted record for '{removed.name}' ({removed.student_id}).")


def handle_summary(manager: StudentRecordManager) -> None:
    print("\n--- Class Summary & Distinction Report ---")
    summary = manager.get_summary()
    if summary["count"] == 0:
        print("No student records available yet.")
        return

    print(f"Total Students      : {summary['count']}")
    print(f"Graded Students     : {summary['graded_count']}")
    print(f"Class Average       : {summary['class_avg']:.2f}%")
    print(f"Class Average GPA   : {summary['class_gpa']:.2f} / 10.0")
    print(f"Distinction Count   : {summary['distinction_count']}")
    print(f"Passed / Failed     : {summary['pass_count']} / {summary['fail_count']}")
    topper = summary.get("topper")
    if topper:
        print(
            f"Topper              : {topper.name} ({topper.student_id}) "
            f"- {topper.average:.2f}% | GPA {topper.gpa:.2f} | {topper.badge}"
        )


def display_menu() -> None:
    print("\n============================================")
    print("  Student Grade & Record Management System")
    print("============================================")
    print("  1. Add / Register Student")
    print("  2. View All Students")
    print("  3. Search Student")
    print("  4. Update Student Record")
    print("  5. Delete Student Record")
    print("  6. Class Summary & Topper Report")
    print("  7. Exit")
    print("============================================")


def main() -> None:
    manager = StudentRecordManager()
    while True:
        display_menu()
        try:
            choice = input("Choose an option (1-7): ").strip()
        except (EOFError, KeyboardInterrupt):
            print("\nExiting. Goodbye!")
            break

        if choice == "1":
            handle_add(manager)
        elif choice == "2":
            print_students_table(manager.list_students())
        elif choice == "3":
            handle_search(manager)
        elif choice == "4":
            handle_update(manager)
        elif choice == "5":
            handle_delete(manager)
        elif choice == "6":
            handle_summary(manager)
        elif choice == "7":
            print("Goodbye! All records are saved in students.json.")
            break
        else:
            print("Invalid choice. Please enter a number from 1 to 7.")


if __name__ == "__main__":
    main()
