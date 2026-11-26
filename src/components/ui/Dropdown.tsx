"use client";

import {
  autoUpdate,
  flip,
  FloatingFocusManager,
  FloatingPortal,
  offset,
  shift,
  useDismiss,
  useFloating,
  useHover,
  useInteractions,
  useRole,
} from "@floating-ui/react";
import { ChevronRight } from "lucide-react";
import React, { ReactNode, useState } from "react";

export type DropdownItem = {
  label: string;
  onClick?: () => void;
  icon?: ReactNode;
  disabled?: boolean;
  // icon?: React.ComponentType<{ className?: string }>;
  children?: DropdownItem[];
};

interface DropdownProps {
  trigger: ReactNode;
  items?: DropdownItem[];
  content?: ReactNode;
  optionsClass?: string;
  optionContainerClass?: string;
  placement?: "bottom-start" | "bottom-end" | "top-start" | "top-end";
}

const Dropdown: React.FC<DropdownProps> = ({
  trigger,
  items,
  content,
  placement = "bottom-start",
  optionsClass,
  optionContainerClass,
}) => {
  const [open, setOpen] = useState(false);

  const { refs, floatingStyles, context } = useFloating({
    open,
    onOpenChange: setOpen,
    placement,
    middleware: [
      offset(6),
      flip(),
      shift({
        padding: 8,
      }),
    ],
    whileElementsMounted: autoUpdate,
  });

  const hover = useHover(context, {
    enabled: false,
    move: false,
  });

  const dismiss = useDismiss(context);

  const role = useRole(context, {
    role: "menu",
  });

  const { getReferenceProps, getFloatingProps } = useInteractions([
    hover,
    dismiss,
    role,
  ]);

  return (
    <div className="inline-block">
      {/* Trigger */}
      <div
        ref={(node) => {
          refs.setReference(node);
        }}
        {...getReferenceProps()}
        onClick={() => setOpen((prev) => !prev)}
        className="cursor-pointer"
      >
        {trigger}
      </div>

      {/* Dropdown */}
      {open && (
        <FloatingPortal>
          <FloatingFocusManager context={context} modal={false}>
            <div
              ref={(node) => {
                refs.setFloating(node);
              }}
              style={floatingStyles}
              {...getFloatingProps()}
              className={`z-9999 w-max rounded-md bg-[#FAFAFA] shadow-custom focus:outline-none ${optionContainerClass}`}
            >
              <div className="py-1">
                {content ? (
                  <div onClick={() => setOpen(false)}>{content}</div>
                ) : (
                  items?.map((item, idx) =>
                    item.children ? (
                      <SubMenu key={idx} item={item} />
                    ) : (
                      <button
                        key={idx}
                        disabled={item.disabled ?? false}
                        onClick={() => {
                          item.onClick?.();
                          setOpen(false);
                        }}
                        className={`flex w-full items-center border-b-[0.5px] border-Neutrals200 px-6 py-2 text-left text-sm transition-all duration-300 ease-in last:border-0
                          ${
                            item.disabled
                              ? "bg-Neutrals100 text-Neutrals300"
                              : "cursor-pointer text-Neutrals600 hover:bg-Neutrals200 hover:text-gray-700"
                          }
                          ${optionsClass}`}
                      >
                        {item.icon && (
                          <span
                            className={`mr-3 ${
                              item.disabled ? "opacity-15" : ""
                            }`}
                          >
                            {item.icon}
                          </span>
                        )}

                        {item.label}
                      </button>
                    ),
                  )
                )}
              </div>
            </div>
          </FloatingFocusManager>
        </FloatingPortal>
      )}
    </div>
  );
};

const SubMenu: React.FC<{ item: DropdownItem }> = ({ item }) => {
  const [open, setOpen] = useState(false);

  const { refs, floatingStyles, context } = useFloating({
    open,
    onOpenChange: setOpen,
    placement: "right-start",
    middleware: [
      offset(4),
      flip(),
      shift({
        padding: 8,
      }),
    ],
    whileElementsMounted: autoUpdate,
  });

  const hover = useHover(context, {
    delay: {
      open: 75,
      close: 100,
    },
  });

  const dismiss = useDismiss(context);

  const role = useRole(context, {
    role: "menu",
  });

  const { getReferenceProps, getFloatingProps } = useInteractions([
    hover,
    dismiss,
    role,
  ]);

  return (
    <>
      {/* Parent Item */}
      <button
        ref={(node) => {
          refs.setReference(node);
        }}
        {...getReferenceProps()}
        className="flex w-full cursor-pointer items-center justify-between px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-gray-700"
      >
        <div className="flex items-center">
          {item.icon && <span className="mr-2">{item.icon}</span>}

          {item.label}
        </div>

        <ChevronRight className="h-4 w-4 text-gray-500" />
      </button>

      {/* Submenu */}
      {open && (
        <FloatingPortal>
          <div
            ref={(node) => {
              refs.setFloating(node);
            }}
            style={floatingStyles}
            {...getFloatingProps()}
            className="z-9999 min-w-40 rounded-lg border bg-white shadow-lg ring-1 ring-black ring-opacity-5"
          >
            <div className="py-1">
              {item.children?.map((child, idx) =>
                child.children ? (
                  <SubMenu key={idx} item={child} />
                ) : (
                  <button
                    key={idx}
                    onClick={child.onClick}
                    className="flex w-full items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-gray-700"
                  >
                    {child.icon && <span className="mr-2">{child.icon}</span>}

                    {child.label}
                  </button>
                ),
              )}
            </div>
          </div>
        </FloatingPortal>
      )}
    </>
  );
};

export default Dropdown;

//? Use case

/*

dropdownItems={[
                {
                 label: "Your Profile",
                  icon: User,
                 onClick: () => alert("Profile"),
               },
               {
                 label: "Settings",
                icon: Settings,
               children: [
                   {
                     label: "Account",
                      onClick: () => alert("Account Settings"),
                    },
                    {
                      label: "Preferences",
                      children: [
                        // { label: "Dark Mode", onClick: () => alert("Dark Mode") },
                        {
                          label: "Notifications",
                          onClick: () => alert("Notifications"),
                        },
                      ],
                    },
                  ],
                },
                // { label: "Settings", icon: Settings, onClick: () => alert("Settings") },
                { label: "Sign out", icon: LogOut, onClick: auth.logout },
              ]}
<Dropdown
    trigger={
         <div className="relative inline-block">
      <button
        className={` flex items-center justify-center rounded-full bg-gray-200 overflow-hidden focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 
            font-semibold 
      ${rounded ? "rounded-full" : "rounded-md"} ${className}
            ${sizeMap[size]}`}
             role="img"
      aria-label={alt}
      >
        {src && !imgError ? (
          <img src={src} alt={alt}
                    onError={() => setImgError(true)}

          className="w-full h-full object-cover" />
        ) : initials ? (
          <span className="font-medium text-gray-600">{initials}</span>
        ): (
        // Placeholder fallback (generic user icon emoji or svg)
       
           <svg
              className="w-5 h-5 text-gray-600"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                clipRule="evenodd"
              />
            </svg>
      )}

        {status && (
          <span
            className={`absolute bottom-0 right-0 block w-2.5 h-2.5 rounded-full ring-2 ring-white ${
              statusMap
            }`}
          />
        )}
      </button>

    
    </div>

    }
    items={dropdownItems}
    placement="bottom-end"
    />


*/
