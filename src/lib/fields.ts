export type FieldType =
  | "text"
  | "textarea"
  | "richtext"
  | "image"
  | "video"
  | "file"
  | "media"
  | "date"
  | "number"
  | "select"
  | "checkbox"
  | "slug"
  | "url";

export type Field = {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  default?: string;
  help?: string;
  options?: { value: string; label: string }[];
  /** For select fields whose options come from the database */
  optionsFrom?: "events";
  /** For slug fields: the field to generate from */
  from?: string;
  wide?: boolean;
  /** Store null instead of "" when empty (for optional unique fields such as email) */
  nullable?: boolean;
  /** Suggested values shown as a dropdown while typing (free text still allowed) */
  suggestions?: string[];
  /** Section heading shown above this field in the admin form */
  section?: string;
};
