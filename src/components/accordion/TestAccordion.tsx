"use client";

import { Accordion } from "./Accordion";
import { AccordionGroup } from "./AccordionGroup";

export function TestAccordion() {
  return (
    <div className="space-y-8">
      <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 p-4 text-sm text-gray-700">
        <p className="font-semibold">Manual checks</p>
        <p>
          Ungrouped: each accordion opens and closes independently. Grouped
          allowMultiple=true: multiple can stay open. Grouped
          allowMultiple=false: opening one closes the others.
        </p>
      </div>
      <h2>Ungrouped Accordions (should work independently)</h2>
      <div className="space-y-4">
        <Accordion title="Accordion 1 (Ungrouped)">
          <p>Content for accordion 1</p>
        </Accordion>
        <Accordion title="Accordion 2 (Ungrouped)">
          <p>Content for accordion 2</p>
        </Accordion>
        <Accordion title="Accordion 3 (Ungrouped)">
          <p>Content for accordion 3</p>
        </Accordion>
      </div>

      <h2>Grouped Accordions (allowMultiple true)</h2>
      <AccordionGroup showToggleAll allowMultiple={true}>
        <Accordion id="grouped1" title="Grouped Accordion 1">
          <p>Content for grouped accordion 1</p>
        </Accordion>
        <Accordion id="grouped2" title="Grouped Accordion 2">
          <p>Content for grouped accordion 2</p>
        </Accordion>
        <Accordion id="grouped3" title="Grouped Accordion 3">
          <p>Content for grouped accordion 3</p>
        </Accordion>
      </AccordionGroup>

      <h2>Grouped Accordions (allowMultiple false)</h2>
      <AccordionGroup showToggleAll allowMultiple={false}>
        <Accordion id="single1" title="Single Accordion 1">
          <p>Content for single accordion 1</p>
        </Accordion>
        <Accordion id="single2" title="Single Accordion 2">
          <p>Content for single accordion 2</p>
        </Accordion>
        <Accordion id="single3" title="Single Accordion 3">
          <p>Content for single accordion 3</p>
        </Accordion>
      </AccordionGroup>
    </div>
  );
}
