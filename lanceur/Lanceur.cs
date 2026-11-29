// Initiative Améliorée — lanceur du serveur local
// Deux modes : « Activation locale » (cette machine seulement) et « Activation réseau »
// (accessible depuis les autres appareils du réseau). Voyant : Arrêté / Démarrage / Local / Réseau.
// Compilable avec le compilateur C# 5 fourni avec Windows (voir Compiler.bat).

using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Net;
using System.Net.NetworkInformation;
using System.Net.Sockets;
using System.Text;
using System.Threading;
using System.Windows.Forms;

namespace InitiativeAmelioree
{
    enum Etat { Arrete, Demarrage, Local, Reseau }

    class Voyant : Control
    {
        Color couleur = Color.Gray;
        public Voyant() { DoubleBuffered = true; Size = new Size(22, 22); }
        public Color Couleur { get { return couleur; } set { couleur = value; Invalidate(); } }
        protected override void OnPaint(PaintEventArgs e)
        {
            e.Graphics.SmoothingMode = System.Drawing.Drawing2D.SmoothingMode.AntiAlias;
            using (var b = new SolidBrush(couleur)) e.Graphics.FillEllipse(b, 1, 1, Width - 3, Height - 3);
            using (var p = new Pen(Color.FromArgb(60, 0, 0, 0))) e.Graphics.DrawEllipse(p, 1, 1, Width - 3, Height - 3);
        }
    }

    class FenetreLanceur : Form
    {
        readonly string dossier = AppDomain.CurrentDomain.BaseDirectory;
        readonly Voyant voyant = new Voyant();
        readonly Label texteEtat = new Label();
        readonly Button bLocal = new Button(), bReseau = new Button(), bArreter = new Button(), bOuvrir = new Button();
        readonly NumericUpDown port = new NumericUpDown();
        readonly LinkLabel lienLocal = new LinkLabel(), lienReseau = new LinkLabel();
        readonly TextBox journal = new TextBox();

        Process serveur;
        Etat etat = Etat.Arrete;
        bool modeReseau;
        bool arretDemande;

        public FenetreLanceur()
        {
            Text = "Initiative Améliorée — serveur";
            Font = new Font("Segoe UI", 9.5f);
            ClientSize = new Size(560, 430);
            MinimumSize = new Size(480, 380);
            StartPosition = FormStartPosition.CenterScreen;

            var titre = new Label { Text = "Initiative Améliorée", Font = new Font("Segoe UI", 15f, FontStyle.Bold), AutoSize = true, Location = new Point(16, 12) };
            voyant.Location = new Point(18, 56);
            texteEtat.Location = new Point(48, 54);
            texteEtat.AutoSize = true;
            texteEtat.Font = new Font("Segoe UI", 12f, FontStyle.Bold);

            bLocal.Text = "Activation locale";
            bReseau.Text = "Activation réseau";
            bArreter.Text = "Arrêter";
            int x = 16;
            foreach (var b in new[] { bLocal, bReseau, bArreter })
            {
                b.Size = new Size(160, 38);
                b.Location = new Point(x, 92);
                x += 170;
                Controls.Add(b);
            }
            bLocal.Click += delegate { Demarrer(false); };
            bReseau.Click += delegate { Demarrer(true); };
            bArreter.Click += delegate { Arreter(); };

            var aide = new Label
            {
                Text = "Locale : accessible depuis ce PC uniquement.   Réseau : aussi depuis une tablette ou un autre PC du même réseau.",
                Location = new Point(16, 136), Size = new Size(530, 36), ForeColor = Color.DimGray
            };

            var lPort = new Label { Text = "Port :", AutoSize = true, Location = new Point(16, 180) };
            port.Minimum = 1024; port.Maximum = 65535; port.Value = LirePort();
            port.Location = new Point(62, 177); port.Width = 80;
            port.ValueChanged += delegate { EcrirePort(); MajAffichage(); };

            lienLocal.Location = new Point(16, 210); lienLocal.AutoSize = true;
            lienReseau.Location = new Point(16, 234); lienReseau.AutoSize = true;
            lienLocal.LinkClicked += delegate { Ouvrir(lienLocal.Text); };
            lienReseau.LinkClicked += delegate { Ouvrir(lienReseau.Text); };

            bOuvrir.Text = "Ouvrir dans le navigateur";
            bOuvrir.Size = new Size(200, 32);
            bOuvrir.Location = new Point(346, 176);
            bOuvrir.Click += delegate { Ouvrir(AdresseLocale()); };

            journal.Multiline = true; journal.ReadOnly = true; journal.ScrollBars = ScrollBars.Vertical;
            journal.Font = new Font("Consolas", 8.5f);
            journal.Location = new Point(16, 262);
            journal.Size = new Size(528, 152);
            journal.Anchor = AnchorStyles.Top | AnchorStyles.Bottom | AnchorStyles.Left | AnchorStyles.Right;

            Controls.AddRange(new Control[] { titre, voyant, texteEtat, aide, lPort, port, lienLocal, lienReseau, bOuvrir, journal });
            FormClosing += delegate { Arreter(); };
            MajAffichage();
            VerifierInstallation();
        }

        // --- Démarrage / arrêt ---------------------------------------------------------------

        void Demarrer(bool reseau)
        {
            if (!VerifierInstallation())
                return;

            Arreter();
            modeReseau = reseau;
            arretDemande = false;

            string adresseIp = reseau ? PremiereAdresseIp() : null;
            var psi = new ProcessStartInfo("node", "server/server.js")
            {
                WorkingDirectory = dossier,
                UseShellExecute = false,
                CreateNoWindow = true,
                RedirectStandardOutput = true,
                RedirectStandardError = true,
                StandardOutputEncoding = Encoding.UTF8,
                StandardErrorEncoding = Encoding.UTF8
            };
            psi.EnvironmentVariables["PORT"] = port.Value.ToString();
            psi.EnvironmentVariables["HOST"] = reseau ? "0.0.0.0" : "127.0.0.1";
            psi.EnvironmentVariables["BASE_URL"] = "http://" + (adresseIp ?? "localhost") + ":" + port.Value;
            psi.EnvironmentVariables["SKIP_OPEN5E_API"] = "1";   // pas d'accès internet nécessaire
            psi.EnvironmentVariables["NODE_ENV"] = "production";

            try
            {
                serveur = new Process { StartInfo = psi, EnableRaisingEvents = true };
                serveur.OutputDataReceived += (s, e) => Recu(e.Data);
                serveur.ErrorDataReceived += (s, e) => Recu(e.Data);
                var ce = serveur;
                serveur.Exited += (s, e) => BeginInvoke((Action)delegate { ServeurTermine(ce); });
                serveur.Start();
                serveur.BeginOutputReadLine();
                serveur.BeginErrorReadLine();
                Journaliser("Démarrage du serveur (" + (reseau ? "réseau" : "local") + ", port " + port.Value + ")…");
                ChangerEtat(Etat.Demarrage);
            }
            catch (Exception ex)
            {
                Journaliser("Impossible de lancer Node.js : " + ex.Message);
                serveur = null;
                ChangerEtat(Etat.Arrete);
            }
        }

        void Arreter()
        {
            var p = serveur;
            if (p == null)
                return;
            arretDemande = true;
            serveur = null;
            try { if (!p.HasExited) { p.Kill(); p.WaitForExit(3000); } } catch { }
            Journaliser("Serveur arrêté.");
            ChangerEtat(Etat.Arrete);
        }

        void ServeurTermine(Process p)
        {
            if (arretDemande || serveur == null || p != serveur)
                return;   // arrêt demandé, ou ancien processus remplacé par un nouveau
            Journaliser("Le serveur s'est arrêté de lui-même (voir les messages ci-dessus).");
            serveur = null;
            ChangerEtat(Etat.Arrete);
        }

        void Recu(string ligne)
        {
            if (ligne == null)
                return;
            BeginInvoke((Action)delegate
            {
                Journaliser(ligne);
                if (ligne.Contains("Launched Improved Initiative server") && serveur != null)
                    ChangerEtat(modeReseau ? Etat.Reseau : Etat.Local);
            });
        }

        // --- Affichage ---------------------------------------------------------------------

        void ChangerEtat(Etat e)
        {
            etat = e;
            MajAffichage();
        }

        void MajAffichage()
        {
            switch (etat)
            {
                case Etat.Arrete: voyant.Couleur = Color.Gray; texteEtat.Text = "Arrêté (Off)"; break;
                case Etat.Demarrage: voyant.Couleur = Color.Orange; texteEtat.Text = "Démarrage…"; break;
                case Etat.Local: voyant.Couleur = Color.FromArgb(40, 170, 70); texteEtat.Text = "Actif : local (ce PC uniquement)"; break;
                case Etat.Reseau: voyant.Couleur = Color.FromArgb(40, 120, 220); texteEtat.Text = "Actif : réseau"; break;
            }

            bool actif = etat == Etat.Local || etat == Etat.Reseau;
            lienLocal.Text = AdresseLocale();
            lienLocal.Enabled = actif;
            bOuvrir.Enabled = actif;
            port.Enabled = etat == Etat.Arrete;
            bArreter.Enabled = etat != Etat.Arrete;
            bLocal.Enabled = !(etat == Etat.Local);
            bReseau.Enabled = !(etat == Etat.Reseau);

            string ip = PremiereAdresseIp();
            if (etat == Etat.Reseau)
            {
                lienReseau.Text = ip != null ? "http://" + ip + ":" + port.Value : "Aucune adresse réseau trouvée";
                lienReseau.Enabled = ip != null;
                lienReseau.Visible = true;
            }
            else
            {
                lienReseau.Visible = false;
            }
        }

        string AdresseLocale() { return "http://localhost:" + port.Value; }

        void Journaliser(string ligne)
        {
            journal.AppendText(DateTime.Now.ToString("HH:mm:ss") + "  " + ligne + Environment.NewLine);
            if (journal.Lines.Length > 400)
                journal.Lines = new List<string>(journal.Lines).GetRange(journal.Lines.Length - 300, 300).ToArray();
        }

        static void Ouvrir(string url)
        {
            try { Process.Start(url); } catch { }
        }

        // --- Vérifications -------------------------------------------------------------------

        bool VerifierInstallation()
        {
            if (!File.Exists(Path.Combine(dossier, Path.Combine("server", "server.js"))))
            {
                Journaliser("Le serveur n'est pas encore construit : lancez d'abord « Installer.bat » (une seule fois).");
                bLocal.Enabled = bReseau.Enabled = false;
                return false;
            }
            try
            {
                var psi = new ProcessStartInfo("node", "-v") { UseShellExecute = false, CreateNoWindow = true, RedirectStandardOutput = true };
                using (var p = Process.Start(psi))
                {
                    p.WaitForExit(5000);
                }
            }
            catch
            {
                Journaliser("Node.js est introuvable : installez-le depuis https://nodejs.org (version LTS), puis relancez ce programme.");
                bLocal.Enabled = bReseau.Enabled = false;
                return false;
            }
            return true;
        }

        static string PremiereAdresseIp()
        {
            try
            {
                foreach (var ni in NetworkInterface.GetAllNetworkInterfaces())
                {
                    if (ni.OperationalStatus != OperationalStatus.Up
                        || ni.NetworkInterfaceType == NetworkInterfaceType.Loopback
                        || ni.NetworkInterfaceType == NetworkInterfaceType.Tunnel)
                        continue;
                    var props = ni.GetIPProperties();
                    if (props.GatewayAddresses.Count == 0)   // ignore les cartes virtuelles sans passerelle
                        continue;
                    foreach (var a in props.UnicastAddresses)
                        if (a.Address.AddressFamily == AddressFamily.InterNetwork && !IPAddress.IsLoopback(a.Address))
                            return a.Address.ToString();
                }
            }
            catch { }
            return null;
        }

        // --- Réglage du port (fichier lanceur.ini à côté du programme) -----------------------

        string FichierReglages { get { return Path.Combine(dossier, "lanceur.ini"); } }

        int LirePort()
        {
            try
            {
                int p;
                if (File.Exists(FichierReglages) && int.TryParse(File.ReadAllText(FichierReglages).Trim(), out p) && p >= 1024 && p <= 65535)
                    return p;
            }
            catch { }
            return 8080;
        }

        void EcrirePort()
        {
            try { File.WriteAllText(FichierReglages, port.Value.ToString()); } catch { }
        }
    }

    static class Programme
    {
        [STAThread]
        static void Main()
        {
            bool premier;
            using (var m = new Mutex(true, "InitiativeAmelioree-Lanceur", out premier))
            {
                if (!premier)
                {
                    MessageBox.Show("Le lanceur d'Initiative Améliorée est déjà ouvert.", "Initiative Améliorée");
                    return;
                }
                Application.EnableVisualStyles();
                Application.SetCompatibleTextRenderingDefault(false);
                Application.Run(new FenetreLanceur());
            }
        }
    }
}
