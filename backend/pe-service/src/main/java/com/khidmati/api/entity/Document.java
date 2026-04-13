package com.khidmati.api.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "documents")
public class Document {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "pe_id", nullable = false)
    private PE pe;

    private String type;
    private String fichierUrl;

    // getters and setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public PE getPe() { return pe; }
    public void setPe(PE pe) { this.pe = pe; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public String getFichierUrl() { return fichierUrl; }
    public void setFichierUrl(String fichierUrl) { this.fichierUrl = fichierUrl; }
}
