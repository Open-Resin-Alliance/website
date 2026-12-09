---
title: "Form Studio 1: update to 1.0.1 now"
description: "A pre-authentication file-handling issue in the Form Studio 1's local job service could lead to full control of the printer. The 1.0.1 update is deployed; if your printer is on 1.0.0-3191 or earlier, update it now."
pubDate: 2026-12-09
category: engineering
tags: [security, formlabs, form-studio-1, firmware, update]
author:
  name: ORA Security Research
  email: security@openresin.org
  bio: Security research from the Open Resin Alliance. We audit printers we own or legally acquire, publish after fixes are available, and do not release exploit code.
featured: false
draft: false
---

The **Formlabs Form Studio 1** (`CLRK-1-2`) is a networked resin printer that runs its own local job service. PreForm discovers it over mDNS and talks to it on the LAN; the printer is designed to be reachable by the slicer without a cloud account. That local-first model is one of the good parts of the machine. It is also where Formlabs independently found and fixed a file-handling issue, without our help.

The fix landed in **1.0.1-3209**, released on **8 December 2026**. The update is now deployed to printers through the on-device updater.

> **If your printer is on 1.0.0-3191 or earlier, update to 1.0.1-3209 now.**

## Why we audit printers

ORA developers regularly audit 3D printers, not only our own hardware but commercial machines from other vendors. Every printer we audit is one we purchased or otherwise legally acquired and own. We do it because we want our tools to interoperate with them, and because a printer is a networked computer with a resin habit: it holds job data, update paths, telemetry settings and a local API. The audits look at the whole surface:

### What we look at

- **Interoperability** - whether our slicer and file formats can talk to the machine without a cloud account.
- **Network surface** - local services, discovery, authentication and what is reachable from the LAN.
- **Update and recovery** - signed updates, rollback behaviour and what happens when an update fails.
- **Job and file handling** - how uploaded files are named, stored and consumed.
- **Privacy** - cloud dependency, telemetry defaults and what leaves the printer.
- **Repairability** - whether an owner can inspect and service what they bought.

### How we handle findings

We take privacy and security seriously. When a vendor's disclosure programme covers the machine, we report there first, give the vendor room to fix it, and publish a conceptual write-up once a fix is available. We do not publish working exploit code; printers are long-lived LAN devices and a working exploit travels faster than an update.

The Form Studio 1 is one of those audits. We published our [hands-on review](/blog/2026-11-23-formlabs-form-studio-1-review/) in November; this is the security follow-up.

## Disclosure and VDP scope

Formlabs found and fixed this issue independently, without our help; this was not a missed VDP submission. The programme still did not cover the Form 4 or Form Studio 1 generation when we looked, and we would welcome both being added. A VDP that covers the hardware a vendor currently sells is the right place for researchers to send findings privately, and it gives the vendor a chance to fix the issue before it is public.

We are publishing this conceptual follow-up after 1.0.1 became available; again, Formlabs did not need us to find or fix it.

## At a glance

<div class="table-scroll">
  <table>
    <colgroup>
      <col class="col-spec" />
      <col />
    </colgroup>
    <thead>
      <tr>
        <th scope="col">Item</th>
        <th scope="col">Detail</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row">Audit</th>
        <td>Local network services, firmware update and recovery, job/file handling</td>
      </tr>
      <tr>
        <th scope="row">Affected</th>
        <td>Form Studio 1 (<code>CLRK-1-2</code>), firmware <strong>1.0.0-3191 and earlier</strong></td>
      </tr>
      <tr>
        <th scope="row">Fixed</th>
        <td><strong>1.0.1-3209</strong>, released 8 December 2026</td>
      </tr>
      <tr>
        <th scope="row">Discovery</th>
        <td>Formlabs, independently and without ORA's help</td>
      </tr>
      <tr>
        <th scope="row">Exposure</th>
        <td>Local network; no authentication required</td>
      </tr>
      <tr>
        <th scope="row">Impact</th>
        <td>Arbitrary file write leading to <strong>full control of the printer</strong></td>
      </tr>
      <tr>
        <th scope="row">Also fixed</th>
        <td>IPv6 input filtering (IPv6 filter table, both iptables stacks)</td>
      </tr>
      <tr>
        <th scope="row">Disclosure</th>
        <td>No Formlabs VDP route for this generation at the time</td>
      </tr>
      <tr>
        <th scope="row">Action</th>
        <td>Update through the on-device updater</td>
      </tr>
    </tbody>
  </table>
</div>

We tested **1.0.0-3191**. The vulnerable upload path is also present in **0.9.3-3056**, and we have no reason to believe other earlier builds differ. The 1.0.1-3209 image contains the fix.

## The issue

### The upload path

The printer's local job service exposes an upload operation. PreForm uses it to put job assets on the printer. The service accepted a file path from the client and did not constrain where it could land.

That is a file-handling flaw: a crafted upload could place a file outside the intended job area.

### The escalation

The important part is what happens next: the write could reach a path a privileged local component later acted on, turning the file-write into **full control of the printer**.

The whole primitive is on the local network, before any authentication. It is not an internet-facing attack and it does not require the user to click anything on the printer. An attacker needs to be able to reach the printer's local services - the same network the slicer uses.

We are intentionally not naming the exact paths, the individual service methods, or a working payload. Those details are useful for reproducing the issue and are not needed to understand the fix or defend a printer.

## What the fix does

The 1.0.1-3209 `orchestrator` now validates the upload destination rather than trusting the client's name:

- the file name must be a **plain name inside the job directory**;
- symlinks are rejected;
- archive entries that are not regular files are skipped;
- unpacked files are moved into place rather than written wherever the archive points.

That closes the write-outside-the-job path. The fix is in the network-facing upload path, not in a documentation change or a default setting.

## The IPv6 side

1.0.1 also closes a separate gap in the printer's packet filter. On 1.0.0 the saved rules were applied through IPv4 only, and the kernel did not carry the IPv6 filter table, so the IPv6 stack was not covered by the same input policy. We could reach the printer's IPv6-side services on 1.0.0 even where the IPv4 rules said no.

1.0.1 adds the IPv6 filter table, applies the saved rules through both `iptables-restore` and `ip6tables-restore`, adds the IPv6 neighbour-discovery and DHCPv6 allowances, and stops `/data/settings` from overriding the firewall. The practical effect: the IPv6-side services are now behind the same input policy as IPv4.

This is a separate fix from the upload-path issue, not the same bug. Both are in 1.0.1, and the update is the action either way.

## What you should do

1. **Update to 1.0.1-3209 or later** through the printer's on-device updater. The update is now available on printers; check the firmware version if you are not sure it has landed.
2. **Keep the printer's local services on a trusted network.** Do not forward TCP 35 or the printer's other local ports from the internet, and do not put the printer on an untrusted guest VLAN. The protocol assumes the LAN is friendly.
3. If you cannot update immediately, isolate the printer from networks where an attacker could reach its local service.

## Timeline

- **26 November 2026** - we independently reproduced the issue on a stock 1.0.0-3191 printer while reviewing the machine.
- **8 December 2026** - Formlabs independently found and fixed the issue in 1.0.1-3209; the on-device updater has deployed it.
- **9 December 2026** - this conceptual write-up, after the fix was available. Formlabs' VDP did not cover the Form 4 or Form Studio 1 generation at the time.

## Sources

- [Formlabs firmware release notes](https://formlabs.com/support/Firmware-Release-Notes/) - the vendor's 1.0.1 release.
- [Formlabs Form Studio 1: an open-source developer's review](/blog/2026-11-23-formlabs-form-studio-1-review/) - the hands-on interoperability review that preceded this audit.
- [Contact the Open Resin Alliance](/contact) - for questions about this disclosure.

If you have questions about the disclosure, [get in touch](/contact). If you are still running 1.0.0-3191, the most useful thing you can do with this post is update the printer.
