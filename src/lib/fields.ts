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
};
