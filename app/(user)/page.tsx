import { ClassicStorefront } from "./themes/classic/Storefront";
import { ThemeTokens } from "./themes/classic/ThemeTokens";
import "./themes/classic/theme.css";
import "./themes/classic/classic.css";

export default function UserHomePage() {
  return (
    <>
      <ThemeTokens />
      <ClassicStorefront />
    </>
  );
}