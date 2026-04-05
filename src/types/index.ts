export interface Student {
  id: string;
  name: string;
  imageUrl?: string;
  imageData?: string;
  encodings: number[];
  totalAbsences: number;
  isAbsent?: boolean;
}

export interface Class {
  id: string;
  name: string;
  studentCount: number;
  createdAt: number;
}

export interface AbsenceRecord {
  id: string;
  classId: string;
  date: number;
  imageUrl: string;
  absentStudents: string[];
  presentStudents: string[];
}
