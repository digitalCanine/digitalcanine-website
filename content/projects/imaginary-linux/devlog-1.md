## Imaginary Linux dev log 1

`2026-01-09`

---

Well the second release of imaginary is done. Though some might call it the first real release.

It includes a lot of new stuff, its a lot more than just an arch installer now like how 0.5.6 was. This version is much more hardened, has a better install script, and also includes the Imaginary Angel script. I'll talk about the Imaginary Angel in another devlog to be posted soon-ish, maybe tomorrow. But essentially its a script that help find vulnerabilities in your system and fix them. It checks for overall system health, for network issues, system integrity, all that good stuff. It also hardens the system, which is how Imaginary really becomes a rolling distro. Applying security patches through a package is kinda hard cause of the way pacman handles file ownership. However pacman *can* update imaginary angel which in turn can update your hardening.

Right now the installer allows the user to choose a bunch of options, basic stuff of course like username, password, drive partitions, but also DE / WM and additional packages.

The next steps for Imaginary is the creation of a custom kernel, the ability to encrypt your drives when installing, better hardening, the creation of imaginary angel 2.0, and other stuff. I'll start with the hardest part here, the kernel. Though I'll probably start next week, I just finished the installer and imaginary-angel I think I deserve a small break lol

Toodles!

---

