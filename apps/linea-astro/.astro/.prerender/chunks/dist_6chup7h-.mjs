import * as React from "react";
import "react/jsx-runtime";
// ../../node_modules/.bun/@radix-ui+react-direction@1.2.2+adfdc4fce95a09e5/node_modules/@radix-ui/react-direction/dist/index.mjs
var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", {
	value,
	configurable: true
});
var Direction = {
	LTR: "ltr",
	RTL: "rtl"
};
var DirectionContext = React.createContext(void 0);
function useDirection(localDir) {
	const globalDir = React.useContext(DirectionContext);
	return localDir || globalDir || Direction.LTR;
}
__name(useDirection, "useDirection");
export { useDirection as t };
