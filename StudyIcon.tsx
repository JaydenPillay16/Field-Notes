import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBookOpen,
  faBrain,
  faClipboardCheck,
  faLayerGroup,
} from "@fortawesome/free-solid-svg-icons";

const icons = {
  book: faBookOpen,
  brain: faBrain,
  practice: faClipboardCheck,
  layers: faLayerGroup,
} as const;

type StudyIconProps = {
  kind: keyof typeof icons;
  className?: string;
};

export default function StudyIcon({ kind, className = "" }: StudyIconProps) {
  return (
    <span className={`study-icon study-icon--${kind} ${className}`} aria-hidden="true">
      <FontAwesomeIcon icon={icons[kind]} />
    </span>
  );
}
