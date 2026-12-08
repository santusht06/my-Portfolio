import * as React from "react";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";
import axios from "axios";
import { GoArrowUpRight } from "react-icons/go";
import { LuLoader } from "react-icons/lu";
import { FiCopy, FiCheck } from "react-icons/fi";

import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  InputGroupTextarea,
} from "@/components/ui/input-group";
import ActionPill from "@/components/ActionPill";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import { profileData } from "@/data/portfolioData";

const formSchema = z.object({
  name: z
    .string()
    .min(2, "Name must be at least 2 characters.")
    .max(50, "Name must be at most 50 characters."),
  email: z
    .string()
    .min(1, "Email is required.")
    .email("Please enter a valid email address."),
  phone: z
    .string()
    .max(20, "Phone number cannot exceed 20 characters.")
    .optional()
    .or(z.literal("")),
  message: z
    .string()
    .min(10, "Message must be at least 10 characters.")
    .max(500, "Message must be at most 500 characters."),
});

export default function ContactView() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      message: "",
    },
  });

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(profileData.email);
    setCopiedEmail(true);
    toast.success("Email copied to clipboard");
    setTimeout(() => setCopiedEmail(false), 1800);
  };

  async function onSubmit(data) {
    try {
      setIsSubmitting(true);
      const API_BASE = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
      const response = await axios.post(`${API_BASE}/api/v1/sendmail`, data);

      if (response.status === 200 || response.data?.success) {
        toast.success("Message sent successfully", {
          description: "Thank you for reaching out. I'll reply shortly.",
        });
        form.reset();
      } else {
        toast.error(response.data?.message || "Failed to send message.");
      }
    } catch (error) {
      const errorMsg =
        error.response?.data?.message ||
        (error.code === "ERR_NETWORK"
          ? `Could not reach backend API. Email directly at ${profileData.email}`
          : "An unexpected error occurred while sending your message.");

      toast.error("Unable to send message", {
        description: errorMsg,
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="w-full pt-[calc(var(--header-height)+40px)]">
      <SEOHead canonical="/contact" />

      <section className="dr-layout-block mb-14">
        <div className="dr-layout-grid !px-0 gap-y-12 items-start">
          {/* Left Column: Mega Headline + Direct Contact Channels */}
          <div className="col-span-full lg:col-span-5 space-y-6">
            <h1 className="dr-h1 text-[var(--color-contrast)] leading-none">
              GET IN TOUCH
            </h1>
            <p className="dr-p text-[#b0b0b0] max-w-[42ch]">
              Available for software engineering roles, distributed systems architecture, and high-impact backend builds across North America and IST timezones.
            </p>

            <div className="pt-4 space-y-3">
              <p className="dr-p-xs text-[#8c8c8c]">DIRECT EMAIL</p>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full border border-white/15 bg-white/[0.04] hover:border-[#ff98a2] text-xs font-mono text-[#efefef] transition-colors cursor-pointer"
              >
                <span>{profileData.email}</span>
                {copiedEmail ? (
                  <FiCheck className="text-[#ff98a2]" />
                ) : (
                  <FiCopy className="text-[#8c8c8c]" />
                )}
              </button>
            </div>
          </div>

          {/* Right Column: Lenis-Styled Form Card */}
          <div className="col-span-full lg:col-start-6 lg:col-span-7">
            <div className="rounded-[14px] border border-white/15 bg-[#060606]/90 backdrop-blur-md p-6 sm:p-8">
              <div className="pb-6 mb-6 border-b border-white/10">
                <h2 className="dr-h4 text-[#efefef]">SEND A MESSAGE</h2>
                <p className="text-xs sm:text-sm text-[#8c8c8c] mt-2">
                  Fill out the fields below. Typical response time is under 24 hours.
                </p>
              </div>

              <form id="contact-form" noValidate onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FieldGroup>
                  <Controller
                    name="name"
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor="contact-form-name" className="text-[#efefef]">
                          <span>Your Name</span>
                          <span className="text-[#ff98a2]">*</span>
                        </FieldLabel>
                        <Input
                          {...field}
                          id="contact-form-name"
                          aria-invalid={fieldState.invalid}
                          placeholder="e.g. Alex Rivera"
                          autoComplete="name"
                          className="h-11 bg-white/[0.03] border-white/15 text-[#efefef] focus-visible:ring-[#ff98a2]"
                        />
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                      </Field>
                    )}
                  />

                  <Controller
                    name="email"
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor="contact-form-email" className="text-[#efefef]">
                          <span>Your Email</span>
                          <span className="text-[#ff98a2]">*</span>
                        </FieldLabel>
                        <Input
                          {...field}
                          id="contact-form-email"
                          type="email"
                          aria-invalid={fieldState.invalid}
                          placeholder="alex@company.com"
                          autoComplete="email"
                          className="h-11 bg-white/[0.03] border-white/15 text-[#efefef] focus-visible:ring-[#ff98a2]"
                        />
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                      </Field>
                    )}
                  />

                  <Controller
                    name="phone"
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor="contact-form-phone" className="text-[#efefef]">
                          <span>Phone Number</span>
                          <span className="text-[11px] font-mono text-[#8c8c8c] font-normal">
                            (Optional)
                          </span>
                        </FieldLabel>
                        <Input
                          {...field}
                          id="contact-form-phone"
                          type="tel"
                          aria-invalid={fieldState.invalid}
                          placeholder="+1 (555) 012-3456"
                          autoComplete="tel"
                          className="h-11 bg-white/[0.03] border-white/15 text-[#efefef] focus-visible:ring-[#ff98a2]"
                        />
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                      </Field>
                    )}
                  />

                  <Controller
                    name="message"
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor="contact-form-message" className="text-[#efefef]">
                          <span>Message</span>
                          <span className="text-[#ff98a2]">*</span>
                        </FieldLabel>
                        <InputGroup className="bg-white/[0.03] border-white/15 focus-within:ring-[#ff98a2]">
                          <InputGroupTextarea
                            {...field}
                            id="contact-form-message"
                            placeholder="Share details about the role, system architecture, or timeline..."
                            rows={5}
                            className="min-h-32 resize-none text-[#efefef]"
                            aria-invalid={fieldState.invalid}
                          />
                          <InputGroupAddon align="block-end" className="border-white/10">
                            <InputGroupText className="tabular-nums text-[#8c8c8c]">
                              {field.value.length}/500 characters
                            </InputGroupText>
                          </InputGroupAddon>
                        </InputGroup>
                        <FieldDescription className="text-[#8c8c8c]">
                          Messages go directly to my inbox and Supabase backup log.
                        </FieldDescription>
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                      </Field>
                    )}
                  />
                </FieldGroup>

                <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => form.reset()}
                    className="dr-cta text-xs text-[#8c8c8c] hover:text-[#efefef] cursor-pointer transition-colors"
                  >
                    RESET FORM
                  </button>

                  <ActionPill
                    type="submit"
                    disabled={isSubmitting}
                    label={isSubmitting ? "SENDING..." : "SEND MESSAGE"}
                    hoverLabel="DISPATCH"
                    icon={isSubmitting ? <LuLoader className="animate-spin" /> : <GoArrowUpRight />}
                  />
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
